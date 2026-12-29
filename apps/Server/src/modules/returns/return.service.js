import { SalesReturn } from './return.model.js';
import { CreditNote } from './creditNote.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { Inventory } from '../inventory/inventory.model.js';
import { StockMovement } from '../inventory/stockMovement.model.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { ApiError } from '../../utils/ApiError.js';
import { syncLowStockAlert } from '../notifications/notification.service.js';

export async function listReturns(businessId) {
  const rows = await SalesReturn.find({ businessId })
    .populate('originalInvoiceId', 'invoiceNumber grandTotalPaise')
    .populate('customerId', 'name phone')
    .populate('createdBy', 'name role')
    .sort({ createdAt: -1 })
    .limit(50);
  return rows.map((r) => r.toJSON());
}

export async function createReturn(businessId, userId, payload) {
  return withTransaction(async (session) => {
    const invoice = await Invoice.findOne({
      _id: payload.originalInvoiceId,
      businessId,
    }).session(session);
    if (!invoice) throw new ApiError(404, 'Original invoice not found');
    if (invoice.status === 'cancelled' || invoice.status === 'held') {
      throw new ApiError(400, `Cannot process return for a ${invoice.status} bill`);
    }

    const [salesReturn] = await SalesReturn.create(
      [
        {
          businessId,
          branchId: payload.branchId,
          originalInvoiceId: payload.originalInvoiceId,
          customerId: payload.customerId || invoice.customerId,
          type: payload.type || 'return',
          reason: payload.reason,
          refundAmountPaise: payload.refundAmountPaise,
          refundMethod: payload.refundMethod || 'cash',
          items: payload.items,
          createdBy: userId,
        },
      ],
      { session }
    );

    for (const item of payload.items) {
      const inv = await Inventory.findOne({
        businessId,
        branchId: payload.branchId,
        variantId: item.variantId,
      }).session(session);

      if (inv) {
        inv.quantity += item.qty;
        await inv.save({ session });

        await StockMovement.create(
          [
            {
              businessId,
              branchId: payload.branchId,
              variantId: item.variantId,
              type: 'return',
              quantityDelta: item.qty,
              balanceAfter: inv.quantity,
              referenceId: salesReturn._id.toString(),
              notes: `Return (${invoice.invoiceNumber}): ${payload.reason}`,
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
            productId: inv.productId,
            quantity: inv.quantity,
            reorderLevel: inv.reorderLevel,
          },
          { session }
        );
      }
    }

    if (payload.refundAmountPaise >= invoice.grandTotalPaise) {
      invoice.status = 'refunded';
      await invoice.save({ session });
    }

    let creditNote = null;
    if (payload.refundMethod === 'store_credit') {
      const [cn] = await CreditNote.create(
        [
          {
            businessId,
            returnId: salesReturn._id,
            customerId: payload.customerId || invoice.customerId,
            code: `CN-${Date.now().toString().slice(-6)}`,
            amountPaise: payload.refundAmountPaise,
            balancePaise: payload.refundAmountPaise,
          },
        ],
        { session }
      );
      creditNote = cn.toJSON();
    }

    return { salesReturn: salesReturn.toJSON(), creditNote };
  });
}
