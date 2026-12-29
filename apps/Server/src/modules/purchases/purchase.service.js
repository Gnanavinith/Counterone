import { PERMISSIONS, ROLE_PERMISSIONS } from '@garment-suite/shared';
import { Purchase } from './purchase.model.js';
import { PurchaseItem } from './purchaseItem.model.js';
import { PurchaseReturn } from './purchaseReturn.model.js';
import { Supplier } from '../suppliers/supplier.model.js';
import { Variant } from '../products/variant.model.js';
import { Inventory } from '../inventory/inventory.model.js';
import { StockMovement } from '../inventory/stockMovement.model.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { ApiError } from '../../utils/ApiError.js';
import { syncLowStockAlert } from '../notifications/notification.service.js';

export async function listPurchases(businessId, { branchFilter } = {}) {
  const filter = { businessId };
  if (branchFilter) filter.branchId = branchFilter;
  const purchases = await Purchase.find(filter)
    .populate('supplierId', 'name phone')
    .populate('branchId', 'name code')
    .sort({ purchaseDate: -1 })
    .limit(50);
  return purchases.map((p) => p.toJSON());
}

export async function createPurchase(businessId, userId, payload, actorRole) {
  const paidPaise = payload.paidPaise ?? 0;
  if (paidPaise > 0) {
    const allowed = (ROLE_PERMISSIONS[actorRole] || []).includes(PERMISSIONS.SUPPLIER_PAYMENT);
    if (!allowed) {
      throw new ApiError(403, 'Insufficient permissions to record supplier payments');
    }
  }

  return withTransaction(async (session) => {
    let subtotalPaise = 0;
    let gstPaise = 0;

    const preparedItems = payload.items.map((item) => {
      const lineSub = item.costPricePaise * item.qty;
      const lineGst = Math.round((lineSub * (item.gstRatePercent ?? 5)) / 100);
      subtotalPaise += lineSub;
      gstPaise += lineGst;
      return {
        ...item,
        lineTotalPaise: lineSub + lineGst,
      };
    });

    const discountPaise = payload.discountPaise ?? 0;
    const totalPaise = Math.max(0, subtotalPaise + gstPaise - discountPaise);
    const paidPaise = payload.paidPaise ?? 0;
    const paymentStatus =
      paidPaise >= totalPaise ? 'paid' : paidPaise > 0 ? 'partially_paid' : 'unpaid';

    const [purchase] = await Purchase.create(
      [
        {
          businessId,
          branchId: payload.branchId,
          supplierId: payload.supplierId,
          purchaseInvoiceNo: payload.purchaseInvoiceNo,
          purchaseDate: payload.purchaseDate || new Date(),
          subtotalPaise,
          discountPaise,
          gstPaise,
          totalPaise,
          paidPaise,
          paymentStatus,
          createdBy: userId,
        },
      ],
      { session }
    );

    await PurchaseItem.insertMany(
      preparedItems.map((i) => ({ ...i, businessId, purchaseId: purchase._id })),
      { session }
    );

    for (const item of preparedItems) {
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
      inv.quantity += item.qty;
      await inv.save({ session });

      await Variant.updateOne(
        { _id: item.variantId, businessId },
        { $set: { costPricePaise: item.costPricePaise } },
        { session }
      );

      await StockMovement.create(
        [
          {
            businessId,
            branchId: payload.branchId,
            variantId: item.variantId,
            type: 'purchase',
            quantityDelta: item.qty,
            balanceAfter: inv.quantity,
            referenceId: purchase._id.toString(),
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
        },
        { session }
      );
    }

    const dueDelta = Math.max(0, totalPaise - paidPaise);
    await Supplier.updateOne(
      { _id: payload.supplierId, businessId },
      {
        $inc: {
          totalPurchasesPaise: totalPaise,
          outstandingPaise: dueDelta,
          poCount: 1,
        },
      },
      { session }
    );

    return purchase.toJSON();
  });
}

export async function createPurchaseReturn(businessId, userId, purchaseId, { reason, items }) {
  return withTransaction(async (session) => {
    const purchase = await Purchase.findOne({ _id: purchaseId, businessId }).session(session);
    if (!purchase) throw new ApiError(404, 'Purchase not found');

    let returnTotalPaise = 0;
    for (const item of items) {
      const inv = await Inventory.findOne({
        businessId,
        branchId: purchase.branchId,
        variantId: item.variantId,
      }).session(session);
      if (!inv || inv.quantity < item.qty) {
        throw new ApiError(400, 'Insufficient stock to process purchase return');
      }
      inv.quantity -= item.qty;
      await inv.save({ session });

      returnTotalPaise += item.qty * (item.costPricePaise || 0);

      await StockMovement.create(
        [
          {
            businessId,
            branchId: purchase.branchId,
            variantId: item.variantId,
            type: 'adjustment',
            quantityDelta: -item.qty,
            balanceAfter: inv.quantity,
            referenceId: purchase._id.toString(),
            notes: `Purchase return (${purchase.purchaseInvoiceNo}): ${reason}`,
            createdBy: userId,
          },
        ],
        { session }
      );

      await syncLowStockAlert(
        {
          businessId,
          branchId: purchase.branchId,
          variantId: item.variantId,
          productId: inv.productId,
          quantity: inv.quantity,
          reorderLevel: inv.reorderLevel,
        },
        { session }
      );
    }

    if (returnTotalPaise > 0) {
      const supplier = await Supplier.findOne({ _id: purchase.supplierId, businessId }).session(
        session
      );
      if (supplier) {
        supplier.outstandingPaise = Math.max(0, (supplier.outstandingPaise || 0) - returnTotalPaise);
        await supplier.save({ session });
      }
    }

    await PurchaseReturn.create(
      [
        {
          businessId,
          branchId: purchase.branchId,
          purchaseId: purchase._id,
          supplierId: purchase.supplierId,
          reason,
          totalPaise: returnTotalPaise,
          items,
          createdBy: userId,
        },
      ],
      { session }
    );

    return { purchaseId, returnTotalPaise, reason };
  });
}
