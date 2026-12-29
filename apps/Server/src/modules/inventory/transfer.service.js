import { PERMISSIONS } from '@garment-suite/shared';
import { StockTransfer } from './transfer.model.js';
import { Inventory } from './inventory.model.js';
import { StockMovement } from './stockMovement.model.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { logAudit } from '../audit/audit.service.js';
import { ApiError } from '../../utils/ApiError.js';
import { createNotification, syncLowStockAlert } from '../notifications/notification.service.js';

export async function listTransfers(businessId, { branchFilter } = {}) {
  const filter = { businessId };
  if (branchFilter) {
    filter.$or = [{ fromBranchId: branchFilter }, { toBranchId: branchFilter }];
  }
  const rows = await StockTransfer.find(filter)
    .populate('fromBranchId', 'name code')
    .populate('toBranchId', 'name code')
    .populate('requestedBy', 'name')
    .sort({ createdAt: -1 })
    .limit(50);
  return rows.map((r) => r.toJSON());
}

export async function requestTransfer(businessId, userId, payload) {
  if (payload.fromBranchId === payload.toBranchId) {
    throw new ApiError(400, 'Source and destination branches must be different');
  }
  const count = await StockTransfer.countDocuments({ businessId });
  const transferNumber = `TR-${String(count + 1).padStart(5, '0')}`;
  const doc = await StockTransfer.create({
    businessId,
    transferNumber,
    fromBranchId: payload.fromBranchId,
    toBranchId: payload.toBranchId,
    items: payload.items,
    notes: payload.notes,
    requestedBy: userId,
    status: 'requested',
  });
  await createNotification({
    businessId,
    branchId: payload.fromBranchId,
    branchIds: [payload.fromBranchId, payload.toBranchId],
    type: 'approval',
    requiredPermission: PERMISSIONS.TRANSFER_MANAGE,
    title: `Transfer approval needed: ${transferNumber}`,
    message: `${payload.items?.length || 0} item(s) requested`,
    link: '/inventory/transfers',
    entityType: 'StockTransfer',
    entityId: doc._id,
  });
  return doc.toJSON();
}

export async function approveTransfer(businessId, userId, transferId) {
  const doc = await StockTransfer.findOne({ _id: transferId, businessId });
  if (!doc) throw new ApiError(404, 'Transfer not found');
  if (doc.status !== 'requested') {
    throw new ApiError(400, `Transfer cannot be approved from status ${doc.status}`);
  }
  doc.status = 'approved';
  doc.approvedBy = userId;
  await doc.save();
  await createNotification({
    businessId,
    branchId: doc.fromBranchId,
    branchIds: [doc.fromBranchId, doc.toBranchId],
    type: 'transfer',
    requiredPermission: PERMISSIONS.INVENTORY_READ,
    title: `Transfer approved: ${doc.transferNumber}`,
    message: 'Ready for dispatch',
    link: '/inventory/transfers',
    entityType: 'StockTransfer',
    entityId: doc._id,
  });
  return doc.toJSON();
}

export async function dispatchTransfer(businessId, userId, transferId) {
  return withTransaction(async (session) => {
    const doc = await StockTransfer.findOne({ _id: transferId, businessId }).session(session);
    if (!doc) throw new ApiError(404, 'Transfer not found');
    if (doc.status !== 'approved' && doc.status !== 'requested') {
      throw new ApiError(400, `Transfer cannot be dispatched from status ${doc.status}`);
    }

    for (const item of doc.items) {
      const inv = await Inventory.findOne({
        businessId,
        branchId: doc.fromBranchId,
        variantId: item.variantId,
      }).session(session);

      if (!inv || inv.quantity < item.qty) {
        throw new ApiError(400, `Insufficient stock in source branch for ${item.sku || item.variantId}`);
      }

      inv.quantity -= item.qty;
      await inv.save({ session });

      await StockMovement.create(
        [
          {
            businessId,
            branchId: doc.fromBranchId,
            variantId: item.variantId,
            type: 'transfer_out',
            quantityDelta: -item.qty,
            balanceAfter: inv.quantity,
            referenceId: doc._id.toString(),
            notes: `Transfer ${doc.transferNumber} dispatched`,
            createdBy: userId,
          },
        ],
        { session }
      );

      await syncLowStockAlert(
        {
          businessId,
          branchId: doc.fromBranchId,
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

    doc.status = 'dispatched';
    doc.dispatchedBy = userId;
    doc.dispatchedAt = new Date();
    await doc.save({ session });
    await createNotification(
      {
        businessId,
        branchId: doc.toBranchId,
        branchIds: [doc.fromBranchId, doc.toBranchId],
        type: 'transfer',
        requiredPermission: PERMISSIONS.INVENTORY_READ,
        title: `Transfer dispatched: ${doc.transferNumber}`,
        message: `${doc.items?.length || 0} item(s) in transit`,
        link: '/inventory/transfers',
        entityType: 'StockTransfer',
        entityId: doc._id,
      },
      { session }
    );
    return doc.toJSON();
  });
}

export async function receiveTransfer(businessId, userId, transferId, { receivedItems } = {}) {
  return withTransaction(async (session) => {
    const doc = await StockTransfer.findOne({ _id: transferId, businessId }).session(session);
    if (!doc) throw new ApiError(404, 'Transfer not found');
    if (doc.status !== 'dispatched') {
      throw new ApiError(400, `Transfer must be dispatched before receiving (status: ${doc.status})`);
    }

    const receivedMap = new Map(
      (receivedItems || []).map((r) => [String(r.variantId), Number(r.receivedQty)])
    );

    for (const item of doc.items) {
      const recQty = receivedMap.has(String(item.variantId))
        ? Math.max(0, Math.min(item.qty, receivedMap.get(String(item.variantId))))
        : item.qty;
      const shortageQty = Math.max(0, item.qty - recQty);
      item.receivedQty = recQty;
      item.shortageQty = shortageQty;

      let destInv = await Inventory.findOne({
        businessId,
        branchId: doc.toBranchId,
        variantId: item.variantId,
      }).session(session);

      if (!destInv) {
        destInv = new Inventory({
          businessId,
          branchId: doc.toBranchId,
          productId: item.productId,
          variantId: item.variantId,
          quantity: 0,
        });
      }

      if (recQty > 0) {
        destInv.quantity += recQty;
        await destInv.save({ session });

        await StockMovement.create(
          [
            {
              businessId,
              branchId: doc.toBranchId,
              variantId: item.variantId,
              type: 'transfer_in',
              quantityDelta: recQty,
              balanceAfter: destInv.quantity,
              referenceId: doc._id.toString(),
              notes:
                shortageQty > 0
                  ? `Transfer ${doc.transferNumber} received (shortage: ${shortageQty})`
                  : `Transfer ${doc.transferNumber} received`,
              createdBy: userId,
            },
          ],
          { session }
        );

        await syncLowStockAlert(
          {
            businessId,
            branchId: doc.toBranchId,
            variantId: item.variantId,
            productId: item.productId,
            quantity: destInv.quantity,
            reorderLevel: destInv.reorderLevel,
            itemName: item.name,
            sku: item.sku,
          },
          { session }
        );
      }
    }

    doc.status = 'received';
    doc.receivedBy = userId;
    doc.receivedAt = new Date();
    await doc.save({ session });

    const shortages = doc.items.filter((i) => i.shortageQty > 0);
    await logAudit({
      businessId,
      branchId: doc.toBranchId,
      userId,
      action: 'branch_transfer',
      entity: 'StockTransfer',
      entityId: doc._id,
      details: {
        transferNumber: doc.transferNumber,
        shortages,
      },
      session,
    });

    await createNotification(
      {
        businessId,
        branchId: doc.toBranchId,
        branchIds: [doc.fromBranchId, doc.toBranchId],
        type: 'transfer',
        requiredPermission: PERMISSIONS.INVENTORY_READ,
        title:
          shortages.length > 0
            ? `Transfer received with shortage: ${doc.transferNumber}`
            : `Transfer received: ${doc.transferNumber}`,
        message:
          shortages.length > 0
            ? `${shortages.length} item(s) had shortage`
            : `${doc.items?.length || 0} item(s) added to stock`,
        link: '/inventory/transfers',
        entityType: 'StockTransfer',
        entityId: doc._id,
      },
      { session }
    );

    return doc.toJSON();
  });
}
