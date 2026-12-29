import mongoose from 'mongoose';
import { PERMISSIONS, ROLE_PERMISSIONS } from '@garment-suite/shared';
import { Notification } from './notification.model.js';
import { resolveBranchFilter } from '../../middleware/tenantScope.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../config/logger.js';
import { Customer } from '../customers/customer.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { Supplier } from '../suppliers/supplier.model.js';
import { Purchase } from '../purchases/purchase.model.js';
import { Variant } from '../products/variant.model.js';
import '../branches/branch.model.js';
import '../products/product.model.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export const NOTIFICATION_TYPE_CONFIG = Object.freeze({
  low_stock: {
    permission: PERMISSIONS.INVENTORY_READ,
    link: '/inventory/stock',
  },
  transfer: {
    permission: PERMISSIONS.INVENTORY_READ,
    link: '/inventory/transfers',
  },
  approval: {
    permission: PERMISSIONS.TRANSFER_MANAGE,
    link: '/inventory/transfers',
  },
  customer_due: {
    permission: PERMISSIONS.CUSTOMER_READ,
    link: '/customers',
  },
  supplier_due: {
    permission: PERMISSIONS.PURCHASE_READ,
    link: '/purchasing/suppliers',
  },
  counter_mismatch: {
    permission: PERMISSIONS.COUNTER_MANAGE,
    link: '/pos',
  },
  bill_cancelled: {
    permission: PERMISSIONS.INVOICE_READ,
    link: '/invoices',
  },
  sync_failure: {
    permission: PERMISSIONS.INVOICE_CREATE,
    link: '/pos',
  },
  // Legacy types
  sale: { permission: PERMISSIONS.INVOICE_READ, link: '/invoices' },
  payment: { permission: PERMISSIONS.INVOICE_READ, link: '/invoices' },
  purchase: { permission: PERMISSIONS.PURCHASE_READ, link: '/purchasing/purchases' },
  return: { permission: PERMISSIONS.RETURN_READ, link: '/returns' },
  sync: { permission: PERMISSIONS.INVOICE_CREATE, link: '/pos' },
});

function toObjectId(val) {
  if (!val) return null;
  return val instanceof mongoose.Types.ObjectId ? val : new mongoose.Types.ObjectId(String(val));
}

export function buildVisibilityFilter({ businessId, tenant, role, branchId, filter, userId }) {
  const userPermissions = ROLE_PERMISSIONS[role] || [];
  const allowedLegacyTypes = Object.entries(NOTIFICATION_TYPE_CONFIG)
    .filter(([, cfg]) => userPermissions.includes(cfg.permission))
    .map(([type]) => type);

  const andClauses = [
    { businessId },
    {
      $or: [
        { requiredPermission: { $in: userPermissions } },
        {
          $or: [{ requiredPermission: { $exists: false } }, { requiredPermission: null }, { requiredPermission: '' }],
          type: { $in: allowedLegacyTypes },
        },
      ],
    },
  ];

  const effectiveBranch = resolveBranchFilter(tenant, branchId);
  if (!tenant?.allBranches && (!tenant?.branchIds || tenant.branchIds.length === 0)) {
    andClauses.push({ branchId: { $in: [] } });
  } else if (typeof effectiveBranch === 'string') {
    andClauses.push({
      $or: [{ branchId: effectiveBranch }, { branchIds: effectiveBranch }],
    });
  } else if (effectiveBranch && Array.isArray(effectiveBranch.$in)) {
    andClauses.push({
      $or: [
        { branchId: { $in: effectiveBranch.$in } },
        { branchIds: { $in: effectiveBranch.$in } },
      ],
    });
  }

  if (filter === 'unread' && userId) {
    andClauses.push({ readBy: { $ne: toObjectId(userId) }, isActive: { $ne: false } });
  }

  return andClauses.length === 1 ? andClauses[0] : { $and: andClauses };
}

function serializeNotification(doc, userId) {
  const obj = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc, id: String(doc._id) };
  const branchObj =
    obj.branchId && typeof obj.branchId === 'object' ? obj.branchId : null;
  const branchIdStr = branchObj
    ? String(branchObj.id || branchObj._id)
    : obj.branchId
      ? String(obj.branchId)
      : null;
  const readByList = Array.isArray(obj.readBy) ? obj.readBy.map(String) : [];
  const isRead = userId ? readByList.includes(String(userId)) : false;

  return {
    id: String(obj.id || obj._id),
    type: obj.type,
    title: obj.title,
    message: obj.message || '',
    link: obj.link || NOTIFICATION_TYPE_CONFIG[obj.type]?.link || '/notifications',
    branchId: branchIdStr,
    branchName: branchObj?.name || null,
    branchCode: branchObj?.code || null,
    entityType: obj.entityType || null,
    entityId: obj.entityId ? String(obj.entityId) : null,
    variantId: obj.variantId ? String(obj.variantId) : null,
    isActive: obj.isActive !== false,
    isRead,
    createdAt: obj.createdAt,
  };
}

export async function listNotifications({
  businessId,
  tenant,
  userId,
  role,
  branchId,
  filter = 'all',
  page = 1,
  limit = 30,
}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);

  const listQuery = buildVisibilityFilter({
    businessId,
    tenant,
    role,
    branchId,
    filter,
    userId,
  });
  const unreadQuery = buildVisibilityFilter({
    businessId,
    tenant,
    role,
    branchId,
    filter: 'unread',
    userId,
  });

  const [rows, total, unreadCount] = await Promise.all([
    Notification.find(listQuery)
      .populate('branchId', 'name code')
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Notification.countDocuments(listQuery),
    Notification.countDocuments(unreadQuery),
  ]);

  return {
    notifications: rows.map((row) => serializeNotification(row, userId)),
    unreadCount,
    total,
    page: safePage,
    limit: safeLimit,
  };
}

export async function getUnreadCount({ businessId, tenant, userId, role, branchId }) {
  const unreadQuery = buildVisibilityFilter({
    businessId,
    tenant,
    role,
    branchId,
    filter: 'unread',
    userId,
  });
  const unreadCount = await Notification.countDocuments(unreadQuery);
  return { unreadCount };
}

export async function markNotificationRead({ businessId, tenant, userId, role, notificationId }) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(404, 'Notification not found');
  }

  const visibility = buildVisibilityFilter({
    businessId,
    tenant,
    role,
    userId,
  });

  const doc = await Notification.findOneAndUpdate(
    { _id: notificationId, ...visibility },
    { $addToSet: { readBy: toObjectId(userId) } },
    { new: true }
  ).populate('branchId', 'name code');

  if (!doc) {
    throw new ApiError(404, 'Notification not found');
  }

  return { notification: serializeNotification(doc, userId) };
}

export async function markAllRead({ businessId, tenant, userId, role, branchId }) {
  const unreadQuery = buildVisibilityFilter({
    businessId,
    tenant,
    role,
    branchId,
    filter: 'unread',
    userId,
  });

  const result = await Notification.updateMany(unreadQuery, {
    $addToSet: { readBy: toObjectId(userId) },
  });

  return {
    markedAllRead: true,
    modifiedCount: result.modifiedCount ?? 0,
  };
}

export async function createNotification(
  {
    businessId,
    branchId,
    branchIds,
    type,
    requiredPermission,
    title,
    message = '',
    link,
    entityType,
    entityId,
    variantId,
    dedupKey,
  },
  { session } = {}
) {
  const cfg = NOTIFICATION_TYPE_CONFIG[type];
  if (!cfg) return null;

  const perm = requiredPermission || cfg.permission;
  const targetLink = link || cfg.link;
  const allBranchIds = Array.isArray(branchIds) && branchIds.length > 0
    ? branchIds.filter(Boolean)
    : branchId
      ? [branchId]
      : [];

  try {
    if (dedupKey) {
      const doc = await Notification.findOneAndUpdate(
        { businessId, dedupKey, isActive: true },
        {
          $setOnInsert: {
            businessId,
            branchId: branchId || allBranchIds[0] || undefined,
            branchIds: allBranchIds,
            type,
            requiredPermission: perm,
            dedupKey,
            isActive: true,
            readBy: [],
          },
          $set: {
            title,
            message,
            link: targetLink,
            entityType,
            entityId,
            variantId,
          },
        },
        { upsert: true, new: true, session }
      );
      return doc;
    }

    const [created] = await Notification.create(
      [
        {
          businessId,
          branchId: branchId || allBranchIds[0] || undefined,
          branchIds: allBranchIds,
          type,
          requiredPermission: perm,
          title,
          message,
          link: targetLink,
          entityType,
          entityId,
          variantId,
          isActive: true,
          readBy: [],
        },
      ],
      { session }
    );
    return created;
  } catch (err) {
    logger.warn('Failed to persist notification', {
      type,
      dedupKey,
      message: err.message,
    });
    return null;
  }
}

export async function syncLowStockAlert(
  {
    businessId,
    branchId,
    variantId,
    productId,
    quantity,
    reorderLevel = 5,
    itemName,
    sku,
  },
  { session } = {}
) {
  if (!businessId || !branchId || !variantId) return null;

  const threshold = Number(reorderLevel ?? 5);
  const qty = Number(quantity ?? 0);
  const dedupKey = `low_stock:${branchId}:${variantId}`;

  if (qty <= threshold) {
    let resolvedName = itemName;
    let resolvedSku = sku;
    if (!resolvedName && !resolvedSku) {
      const variant = await Variant.findById(variantId)
        .select('sku size color productId')
        .populate('productId', 'name')
        .session(session || null);
      if (variant) {
        resolvedSku = variant.sku;
        resolvedName = [variant.productId?.name, variant.size, variant.color].filter(Boolean).join(' ');
      }
    }
    const label = [resolvedName, resolvedSku ? `(${resolvedSku})` : ''].filter(Boolean).join(' ') || 'Item';
    const title = `Low stock: ${label}`;
    const message = `${qty} left in stock (reorder level ${threshold})`;

    return Notification.findOneAndUpdate(
      { businessId, branchId, variantId, type: 'low_stock', isActive: true },
      {
        $setOnInsert: {
          businessId,
          branchId,
          branchIds: [branchId],
          variantId,
          entityType: 'Variant',
          entityId: variantId,
          type: 'low_stock',
          requiredPermission: PERMISSIONS.INVENTORY_READ,
          link: productId ? `/products/${productId}` : '/inventory/stock',
          dedupKey,
          isActive: true,
          readBy: [],
        },
        $set: {
          title,
          message,
        },
      },
      { upsert: true, new: true, session }
    );
  }

  await Notification.updateMany(
    { businessId, branchId, variantId, type: 'low_stock', isActive: true },
    { $set: { isActive: false } },
    { session }
  );
  return null;
}

function parsePaymentTermDays(paymentTerms) {
  if (!paymentTerms) return 30;
  const lower = String(paymentTerms).toLowerCase();
  if (lower.includes('immediate') || lower.includes('receipt') || lower.includes('cod')) {
    return 0;
  }
  const match = lower.match(/(\d+)/);
  return match ? Number(match[1]) : 30;
}

function formatPaiseShort(paise) {
  const rupees = ((Number(paise) || 0) / 100).toFixed(0);
  return `₹${Number(rupees).toLocaleString('en-IN')}`;
}

export async function runDueNotificationsJob(now = new Date()) {
  const todayKey = now.toISOString().slice(0, 10);
  let createdCount = 0;

  // 1. Overdue customer dues
  const customers = await Customer.find({
    isActive: true,
    outstandingPaise: { $gt: 0 },
  }).select('_id businessId branchId name outstandingPaise creditDueDays');

  for (const customer of customers) {
    const dueDays = customer.creditDueDays > 0 ? customer.creditDueDays : 30;
    const cutoffDate = new Date(now.getTime() - dueDays * DAY_MS);

    const overdueInvoice = await Invoice.findOne({
      businessId: customer.businessId,
      customerId: customer._id,
      creditPaise: { $gt: 0 },
      status: { $nin: ['cancelled', 'refunded', 'held'] },
      issuedAt: { $lte: cutoffDate },
    })
      .sort({ issuedAt: 1 })
      .select('_id branchId invoiceNumber issuedAt');

    if (!overdueInvoice) continue;

    const dedupKey = `customer_due:${customer._id}:${todayKey}`;
    const res = await createNotification({
      businessId: customer.businessId,
      branchId: overdueInvoice.branchId || customer.branchId,
      type: 'customer_due',
      requiredPermission: PERMISSIONS.CUSTOMER_READ,
      title: `Overdue due: ${customer.name}`,
      message: `${formatPaiseShort(customer.outstandingPaise)} pending past ${dueDays}-day credit (${overdueInvoice.invoiceNumber})`,
      link: `/customers/${customer._id}`,
      entityType: 'Customer',
      entityId: customer._id,
      dedupKey,
    });
    if (res) createdCount += 1;
  }

  // 2. Overdue supplier dues
  const unpaidPurchases = await Purchase.find({
    paymentStatus: { $in: ['unpaid', 'partially_paid'] },
  })
    .populate('supplierId', 'name paymentTerms outstandingPaise isActive')
    .sort({ purchaseDate: 1 });

  const alertedSuppliers = new Set();
  for (const purchase of unpaidPurchases) {
    const supplier = purchase.supplierId;
    if (!supplier || supplier.isActive === false || (supplier.outstandingPaise || 0) <= 0) {
      continue;
    }
    const supplierKey = `${purchase.businessId}:${supplier._id}`;
    if (alertedSuppliers.has(supplierKey)) continue;

    const dueDays = parsePaymentTermDays(supplier.paymentTerms);
    const cutoffDate = new Date(now.getTime() - dueDays * DAY_MS);
    if (new Date(purchase.purchaseDate) > cutoffDate) continue;

    alertedSuppliers.add(supplierKey);
    const dedupKey = `supplier_due:${supplier._id}:${todayKey}`;
    const res = await createNotification({
      businessId: purchase.businessId,
      branchId: purchase.branchId,
      type: 'supplier_due',
      requiredPermission: PERMISSIONS.PURCHASE_READ,
      title: `Supplier due: ${supplier.name}`,
      message: `${formatPaiseShort(supplier.outstandingPaise)} overdue (${purchase.purchaseInvoiceNo})`,
      link: `/purchasing/suppliers/${supplier._id}`,
      entityType: 'Supplier',
      entityId: supplier._id,
      dedupKey,
    });
    if (res) createdCount += 1;
  }

  return { createdCount, date: todayKey };
}
