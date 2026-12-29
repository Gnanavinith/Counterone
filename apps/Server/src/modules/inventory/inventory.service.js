import { Inventory } from './inventory.model.js';
import { StockMovement } from './stockMovement.model.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { logAudit } from '../audit/audit.service.js';
import { ApiError } from '../../utils/ApiError.js';
import { syncLowStockAlert } from '../notifications/notification.service.js';

export async function listInventory(businessId, { branchId, role } = {}) {
  const filter = { businessId };
  if (branchId) filter.branchId = branchId;
  const variantFields =
    role === 'cashier'
      ? 'sku size color mrpPaise sellingPricePaise'
      : 'sku size color mrpPaise sellingPricePaise costPricePaise';
  const rows = await Inventory.find(filter)
    .populate('variantId', variantFields)
    .populate('productId', 'name hsnCode');
  return rows.map((r) => r.toJSON());
}

export async function adjustStock({
  businessId,
  branchId,
  variantId,
  productId,
  quantityDelta,
  type = 'adjustment',
  referenceId,
  notes,
  userId,
  allowNegative = false,
}) {
  return withTransaction(async (session) => {
    let inv = await Inventory.findOne({ businessId, branchId, variantId }).session(session);
    if (!inv) {
      inv = new Inventory({ businessId, branchId, variantId, productId, quantity: 0 });
    }

    const nextQty = inv.quantity + quantityDelta;
    if (!allowNegative && nextQty < 0) {
      throw new ApiError(400, 'Insufficient stock for this adjustment');
    }

    inv.quantity = nextQty;
    await inv.save({ session });

    const movement = await StockMovement.create(
      [
        {
          businessId,
          branchId,
          variantId,
          type,
          quantityDelta,
          balanceAfter: nextQty,
          referenceId,
          notes,
          createdBy: userId,
        },
      ],
      { session }
    );

    await logAudit({
      businessId,
      branchId,
      userId,
      action: 'stock_adjustment',
      entity: 'Inventory',
      entityId: inv._id,
      details: { variantId, quantityDelta, balanceAfter: nextQty, notes },
      session,
    });

    await syncLowStockAlert(
      {
        businessId,
        branchId,
        variantId,
        productId: productId || inv.productId,
        quantity: inv.quantity,
        reorderLevel: inv.reorderLevel,
      },
      { session }
    );

    return { inventory: inv.toJSON(), movement: movement[0].toJSON() };
  });
}

export async function listStockMovements(businessId, { variantId, branchId } = {}) {
  const filter = { businessId };
  if (variantId) filter.variantId = variantId;
  if (branchId) filter.branchId = branchId;
  const rows = await StockMovement.find(filter).sort({ createdAt: -1 }).limit(100);
  return rows.map((r) => r.toJSON());
}
