import crypto from 'node:crypto';
import { calculateInvoiceTotals, PERMISSIONS, ROLE_PERMISSIONS } from '@garment-suite/shared';
import { Invoice } from './invoice.model.js';
import { InvoiceItem } from './invoiceItem.model.js';
import { Inventory } from '../inventory/inventory.model.js';
import { StockMovement } from '../inventory/stockMovement.model.js';
import { Payment } from '../payments/payment.model.js';
import { Customer } from '../customers/customer.model.js';
import { Branch } from '../branches/branch.model.js';
import { Product } from '../products/product.model.js';
import { Variant } from '../products/variant.model.js';
import { getSettings, resolveGstRatePercent } from '../settings/settings.service.js';
import { nextInvoiceNumber, getFinancialYearCode } from './invoiceNumber.service.js';
import { logAudit } from '../audit/audit.service.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { ApiError } from '../../utils/ApiError.js';
import { createNotification, syncLowStockAlert } from '../notifications/notification.service.js';

export async function listInvoices(
  businessId,
  { branchFilter, status, createdBy, search, page = 1, limit = 30 } = {}
) {
  const filter = { businessId };
  if (branchFilter) filter.branchId = branchFilter;
  if (status) filter.status = status;
  if (createdBy) filter.createdBy = createdBy;
  if (search) {
    filter.invoiceNumber = { $regex: search.trim(), $options: 'i' };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate('customerId', 'name phone type gstin')
      .populate('createdBy', 'name role')
      .populate('cancelledBy', 'name role')
      .sort({ issuedAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Invoice.countDocuments(filter),
  ]);

  return {
    invoices: invoices.map((i) => i.toJSON()),
    meta: { total, page: Number(page), limit: Number(limit) },
  };
}

export async function createInvoice(businessId, userId, payload, actorRole = 'cashier') {
  const duplicate = await Invoice.findOne({ businessId, clientUuid: payload.clientUuid });
  if (duplicate) {
    throw new ApiError(409, 'Duplicate invoice: clientUuid already processed');
  }

  const [settings, branch, customer] = await Promise.all([
    getSettings(businessId),
    Branch.findOne({ _id: payload.branchId, businessId }),
    payload.customerId ? Customer.findOne({ _id: payload.customerId, businessId }) : null,
  ]);

  const effectiveMode =
    payload.mode || (customer?.type === 'wholesale' ? 'wholesale' : 'retail');
  const documentType = payload.documentType || 'tax_invoice';
  const isTaxInclusive = payload.isTaxInclusive ?? settings.isTaxInclusive ?? true;
  const isInterState = payload.isInterState ?? false;

  if (effectiveMode === 'wholesale') {
    const variantIds = payload.items.map((it) => it.variantId);
    const variants = await Variant.find({ businessId, _id: { $in: variantIds } }).select(
      'minWholesaleQty sku'
    );
    const minQtyMap = new Map(variants.map((v) => [v._id.toString(), v]));
    for (const item of payload.items) {
      const vDoc = minQtyMap.get(String(item.variantId));
      if (vDoc && vDoc.minWholesaleQty > 1 && item.qty < vDoc.minWholesaleQty) {
        throw new ApiError(
          400,
          `Wholesale minimum quantity for ${vDoc.sku} is ${vDoc.minWholesaleQty}`
        );
      }
    }
  }

  const productIds = Array.from(new Set(payload.items.map((it) => String(it.productId))));
  const productsList = await Product.find({ businessId, _id: { $in: productIds } }).select(
    '_id categoryId hsnCode'
  );
  const productMap = new Map(productsList.map((p) => [p._id.toString(), p]));

  // Compute each line's actual net sale price per piece (after item & proportional bill discounts)
  const lineBases = payload.items.map((item) => {
    const qty = Math.max(1, Math.round(item.qty || 1));
    const unitPricePaise = Math.max(0, Math.round(item.unitPricePaise || 0));
    const lineGross = qty * unitPricePaise;
    const lineDiscount = Math.min(lineGross, Math.max(0, Math.round(item.discountPaise || 0)));
    return { item, qty, lineNet: lineGross - lineDiscount };
  });
  const subtotalAfterItemDiscounts = lineBases.reduce((s, b) => s + b.lineNet, 0);
  const clampedBillDiscount = Math.min(
    subtotalAfterItemDiscounts,
    Math.max(0, Math.round(payload.billDiscountPaise ?? 0))
  );
  let remainingBillDisc = clampedBillDiscount;

  const itemsWithSettingsGst = lineBases.map((entry, idx) => {
    let allocated = 0;
    if (clampedBillDiscount > 0 && subtotalAfterItemDiscounts > 0) {
      if (idx === lineBases.length - 1) {
        allocated = remainingBillDisc;
      } else {
        allocated = Math.round((clampedBillDiscount * entry.lineNet) / subtotalAfterItemDiscounts);
        allocated = Math.min(allocated, remainingBillDisc);
        remainingBillDisc -= allocated;
      }
    }
    const netLinePaise = Math.max(0, entry.lineNet - allocated);
    const actualUnitPricePaise = Math.round(netLinePaise / entry.qty);
    const prod = productMap.get(String(entry.item.productId));

    return {
      ...entry.item,
      gstRatePercent:
        documentType === 'bill_of_supply'
          ? 0
          : resolveGstRatePercent(settings, {
              categoryId: prod?.categoryId?.toString() || '',
              hsnCode: prod?.hsnCode || entry.item.hsnCode || '',
              unitPricePaise: actualUnitPricePaise,
            }),
    };
  });

  const totals = calculateInvoiceTotals({
    items: itemsWithSettingsGst,
    billDiscountPaise: payload.billDiscountPaise ?? 0,
    isInterState,
    isTaxInclusive,
  });

  const issuedAt = payload.issuedAt ? new Date(payload.issuedAt) : new Date();

  if (payload.status === 'held') {
    const heldNumber =
      payload.invoiceNumber || `HOLD-${Date.now().toString().slice(-6)}`;
    const invoice = await Invoice.create({
      businessId,
      branchId: payload.branchId,
      clientUuid: payload.clientUuid,
      invoiceNumber: heldNumber,
      financialYear: getFinancialYearCode(issuedAt),
      customerId: payload.customerId || undefined,
      mode: effectiveMode,
      documentType,
      status: 'held',
      isInterState,
      isTaxInclusive,
      grossPaise: totals.grossPaise,
      itemDiscountPaise: totals.itemDiscountPaise,
      billDiscountPaise: totals.billDiscountPaise,
      taxablePaise: totals.taxablePaise,
      cgstPaise: totals.cgstPaise,
      sgstPaise: totals.sgstPaise,
      igstPaise: totals.igstPaise,
      totalTaxPaise: totals.totalTaxPaise,
      roundOffPaise: totals.roundOffPaise,
      grandTotalPaise: totals.grandTotalPaise,
      notes: payload.notes,
      issuedAt,
      createdBy: userId,
    });

    await InvoiceItem.insertMany(
      totals.items.map((item) => ({
        businessId,
        invoiceId: invoice._id,
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        sku: item.sku,
        hsnCode: item.hsnCode,
        qty: item.qty,
        unitPricePaise: item.unitPricePaise,
        discountPaise: item.discountPaise,
        gstRatePercent: item.gstRatePercent,
        taxablePaise: item.taxablePaise,
        totalTaxPaise: item.totalTaxPaise,
        totalPaise: item.totalPaise,
      }))
    );

    return invoice.toJSON();
  }

  const paymentsList = Array.isArray(payload.payments) ? payload.payments : [];
  let pendingCreditPaise = 0;
  for (const p of paymentsList) {
    if (p.method === 'credit') pendingCreditPaise += p.amountPaise;
  }
  if (pendingCreditPaise > 0 && !customer) {
    throw new ApiError(400, 'Customer must be selected for credit payment');
  }

  let creditLimitOverridden = false;
  if (
    pendingCreditPaise > 0 &&
    customer?.creditLimitPaise > 0 &&
    (customer.outstandingPaise || 0) + pendingCreditPaise > customer.creditLimitPaise
  ) {
    const canApproveCredit = (ROLE_PERMISSIONS[actorRole] || []).includes(
      PERMISSIONS.CREDIT_APPROVE
    );
    if (!canApproveCredit || !payload.approveCreditOverride) {
      throw new ApiError(
        403,
        'Customer credit limit exceeded; Manager or Owner approval required'
      );
    }
    creditLimitOverridden = true;
  }

  return withTransaction(async (session) => {
    let invoiceNumber = payload.invoiceNumber;
    let financialYear = getFinancialYearCode(issuedAt);
    if (!invoiceNumber) {
      const seq = await nextInvoiceNumber(businessId, {
        prefix: branch?.invoicePrefix || settings.invoicePrefix,
        date: issuedAt,
        session,
      });
      invoiceNumber = seq.invoiceNumber;
      financialYear = seq.financialYear;
    }

    if (payload.heldInvoiceId) {
      await InvoiceItem.deleteMany({ businessId, invoiceId: payload.heldInvoiceId }).session(
        session
      );
      await Invoice.deleteOne({
        _id: payload.heldInvoiceId,
        businessId,
        status: 'held',
      }).session(session);
    }

    let paidPaise = 0;
    let creditPaise = 0;
    for (const p of paymentsList) {
      if (p.method === 'credit') {
        creditPaise += p.amountPaise;
      } else {
        paidPaise += p.amountPaise;
      }
    }

    const computedStatus =
      paidPaise >= totals.grandTotalPaise
        ? 'paid'
        : paidPaise > 0
          ? 'partially_paid'
          : 'issued';

    const [invoice] = await Invoice.create(
      [
        {
          businessId,
          branchId: payload.branchId,
          clientUuid: payload.clientUuid,
          invoiceNumber,
          financialYear,
          customerId: payload.customerId || undefined,
          mode: effectiveMode,
          documentType,
          status: payload.status || computedStatus,
          isInterState,
          isTaxInclusive,
          grossPaise: totals.grossPaise,
          itemDiscountPaise: totals.itemDiscountPaise,
          billDiscountPaise: totals.billDiscountPaise,
          taxablePaise: totals.taxablePaise,
          cgstPaise: totals.cgstPaise,
          sgstPaise: totals.sgstPaise,
          igstPaise: totals.igstPaise,
          totalTaxPaise: totals.totalTaxPaise,
          roundOffPaise: totals.roundOffPaise,
          grandTotalPaise: totals.grandTotalPaise,
          paidPaise,
          creditPaise,
          notes: payload.notes,
          issuedAt,
          createdBy: userId,
        },
      ],
      { session }
    );

    await InvoiceItem.insertMany(
      totals.items.map((item) => ({
        businessId,
        invoiceId: invoice._id,
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        sku: item.sku,
        hsnCode: item.hsnCode,
        qty: item.qty,
        unitPricePaise: item.unitPricePaise,
        discountPaise: item.discountPaise,
        gstRatePercent: item.gstRatePercent,
        taxablePaise: item.taxablePaise,
        totalTaxPaise: item.totalTaxPaise,
        totalPaise: item.totalPaise,
      })),
      { session }
    );

    for (const item of totals.items) {
      let inv = await Inventory.findOne({
        businessId,
        branchId: payload.branchId,
        variantId: item.variantId,
      }).session(session);

      if (!inv) {
        inv = new Inventory({
          businessId,
          branchId: payload.branchId,
          variantId: item.variantId,
          productId: item.productId,
          quantity: 0,
        });
      }

      if (!settings.allowNegativeStock && inv.quantity < item.qty) {
        throw new ApiError(
          400,
          `Insufficient stock for ${item.name} (${item.sku}): available ${inv.quantity}, requested ${item.qty}`
        );
      }

      inv.quantity -= item.qty;
      await inv.save({ session });

      await StockMovement.create(
        [
          {
            businessId,
            branchId: payload.branchId,
            variantId: item.variantId,
            type: 'sale',
            quantityDelta: -item.qty,
            balanceAfter: inv.quantity,
            referenceId: invoice._id.toString(),
            createdBy: userId,
          },
        ],
        { session }
      );

      await syncLowStockAlert(
        {
          businessId,
          branchId: payload.branchId,
          variantId: item.variantId,
          productId: item.productId,
          quantity: inv.quantity,
          reorderLevel: inv.reorderLevel,
          itemName: item.name,
          sku: item.sku,
        },
        { session }
      );
    }

    for (const p of paymentsList) {
      if (p.method !== 'credit') {
        await Payment.create(
          [
            {
              businessId,
              clientUuid: crypto.randomUUID(),
              invoiceId: invoice._id,
              method: p.method,
              amountPaise: p.amountPaise,
              reference: p.reference,
              paidAt: issuedAt,
              createdBy: userId,
            },
          ],
          { session }
        );
      }
    }

    if (payload.customerId) {
      await Customer.updateOne(
        { _id: payload.customerId, businessId },
        {
          $inc: {
            ordersCount: 1,
            totalSpentPaise: totals.grandTotalPaise,
            outstandingPaise: creditPaise,
          },
        },
        { session }
      );
    }

    if (totals.billDiscountPaise > 0 || totals.itemDiscountPaise > 0) {
      await logAudit({
        businessId,
        branchId: payload.branchId,
        userId,
        action: 'discount_override',
        entity: 'Invoice',
        entityId: invoice._id,
        details: {
          invoiceNumber,
          itemDiscountPaise: totals.itemDiscountPaise,
          billDiscountPaise: totals.billDiscountPaise,
        },
        session,
      });
    }

    if (creditLimitOverridden) {
      await logAudit({
        businessId,
        branchId: payload.branchId,
        userId,
        action: 'credit_override',
        entity: 'Invoice',
        entityId: invoice._id,
        details: {
          invoiceNumber,
          customerId: payload.customerId,
          creditPaise,
          creditLimitPaise: customer.creditLimitPaise,
        },
        session,
      });

      await createNotification(
        {
          businessId,
          branchId: payload.branchId,
          type: 'approval',
          requiredPermission: PERMISSIONS.CREDIT_APPROVE,
          title: `Credit limit overridden: ${invoiceNumber}`,
          message: `Approved ₹${(creditPaise / 100).toLocaleString('en-IN')} over limit`,
          link: `/invoices/${invoice._id}`,
          entityType: 'Invoice',
          entityId: invoice._id,
        },
        { session }
      );
    }

    return invoice.toJSON();
  });
}

export async function getInvoiceById(businessId, invoiceId, { createdBy } = {}) {
  const filter = { _id: invoiceId, businessId };
  if (createdBy) filter.createdBy = createdBy;
  const invoice = await Invoice.findOne(filter)
    .populate('customerId', 'name phone email address gstin type state')
    .populate('createdBy', 'name role')
    .populate('cancelledBy', 'name role');
  if (!invoice) throw new ApiError(404, 'Invoice not found');

  const [items, payments] = await Promise.all([
    InvoiceItem.find({ businessId, invoiceId: invoice._id }),
    Payment.find({ businessId, invoiceId: invoice._id }).sort({ paidAt: 1 }),
  ]);

  return {
    invoice: invoice.toJSON(),
    items: items.map((i) => i.toJSON()),
    payments: payments.map((p) => p.toJSON()),
  };
}

export async function cancelInvoice(businessId, userId, invoiceId, { reason }) {
  return withTransaction(async (session) => {
    const invoice = await Invoice.findOne({ _id: invoiceId, businessId }).session(session);
    if (!invoice) throw new ApiError(404, 'Invoice not found');
    if (invoice.status === 'cancelled') {
      throw new ApiError(400, 'Invoice is already cancelled');
    }
    if (invoice.status === 'held') {
      throw new ApiError(400, 'Held drafts cannot be cancelled');
    }

    const items = await InvoiceItem.find({ businessId, invoiceId: invoice._id }).session(session);

    for (const item of items) {
      const inv = await Inventory.findOne({
        businessId,
        branchId: invoice.branchId,
        variantId: item.variantId,
      }).session(session);

      if (inv) {
        inv.quantity += item.qty;
        await inv.save({ session });

        await StockMovement.create(
          [
            {
              businessId,
              branchId: invoice.branchId,
              variantId: item.variantId,
              type: 'adjustment',
              quantityDelta: item.qty,
              balanceAfter: inv.quantity,
              referenceId: invoice._id.toString(),
              notes: `Bill cancelled (${invoice.invoiceNumber}): ${reason}`,
              createdBy: userId,
            },
          ],
          { session }
        );

        await syncLowStockAlert(
          {
            businessId,
            branchId: invoice.branchId,
            variantId: item.variantId,
            productId: inv.productId,
            quantity: inv.quantity,
            reorderLevel: inv.reorderLevel,
            itemName: item.name,
            sku: item.sku,
          },
          { session }
        );
      }
    }

    if (invoice.customerId && invoice.creditPaise > 0) {
      await Customer.updateOne(
        { _id: invoice.customerId, businessId },
        { $inc: { outstandingPaise: -invoice.creditPaise } },
        { session }
      );
    }

    invoice.status = 'cancelled';
    invoice.cancelledBy = userId;
    invoice.cancelledAt = new Date();
    invoice.cancelReason = reason;
    await invoice.save({ session });

    await logAudit({
      businessId,
      branchId: invoice.branchId,
      userId,
      action: 'invoice_cancel',
      entity: 'Invoice',
      entityId: invoice._id,
      details: { invoiceNumber: invoice.invoiceNumber, reason },
      session,
    });

    await createNotification(
      {
        businessId,
        branchId: invoice.branchId,
        type: 'bill_cancelled',
        requiredPermission: PERMISSIONS.INVOICE_READ,
        title: `Bill cancelled: ${invoice.invoiceNumber}`,
        message: reason || 'Cancelled bill',
        link: `/invoices/${invoice._id}`,
        entityType: 'Invoice',
        entityId: invoice._id,
      },
      { session }
    );

    return invoice.toJSON();
  });
}
