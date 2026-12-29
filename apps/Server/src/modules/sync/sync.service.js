import { PERMISSIONS } from '@garment-suite/shared';
import { SyncOperation } from './syncOperation.model.js';
import { createNotification } from '../notifications/notification.service.js';
import { createInvoice } from '../billing/invoice.service.js';
import { recordPayment } from '../payments/payment.service.js';
import { createCustomer } from '../customers/customer.service.js';
import { Product } from '../products/product.model.js';
import { Variant } from '../products/variant.model.js';
import { Customer } from '../customers/customer.model.js';

export async function pushOperations(businessId, userId, { deviceId, operations }) {
  const results = [];

  for (const op of operations) {
    const existing = await SyncOperation.findOne({ businessId, clientUuid: op.clientUuid });
    if (existing) {
      results.push({
        clientUuid: op.clientUuid,
        status: 'duplicate',
        serverId: existing.serverId,
      });
      continue;
    }

    try {
      let serverId = null;
      if (op.entity === 'invoice' && op.action === 'create') {
        const inv = await createInvoice(businessId, userId, {
          ...op.payload,
          clientUuid: op.clientUuid,
        });
        serverId = inv.id;
      } else if (op.entity === 'payment' && op.action === 'create') {
        const res = await recordPayment(businessId, userId, {
          ...op.payload,
          clientUuid: op.clientUuid,
        });
        serverId = res.payment.id;
      } else if (op.entity === 'customer' && op.action === 'create') {
        const cust = await createCustomer(businessId, {
          ...op.payload,
          clientUuid: op.clientUuid,
        });
        serverId = cust.id;
      }

      await SyncOperation.create({
        businessId,
        deviceId,
        clientUuid: op.clientUuid,
        entity: op.entity,
        action: op.action,
        status: 'applied',
        serverId,
      });

      results.push({ clientUuid: op.clientUuid, status: 'applied', serverId });
    } catch (err) {
      const isDuplicate = err.statusCode === 409;
      if (!isDuplicate) {
        await createNotification({
          businessId,
          branchId: op.payload?.branchId,
          type: 'sync_failure',
          requiredPermission: PERMISSIONS.INVOICE_CREATE,
          title: `Offline sync failed (${op.entity})`,
          message: err.message || 'Operation failed during sync',
          link: '/pos',
        });
      }
      results.push({
        clientUuid: op.clientUuid,
        status: isDuplicate ? 'duplicate' : 'failed',
        error: err.message,
      });
    }
  }

  return { results };
}

export async function pullChanges(businessId, { since } = {}) {
  const filter = { businessId };
  if (since) {
    filter.updatedAt = { $gte: new Date(since) };
  }

  const [products, variants, customers] = await Promise.all([
    Product.find(filter).limit(500),
    Variant.find(filter).limit(1000),
    Customer.find(filter).limit(500),
  ]);

  return {
    serverTime: new Date().toISOString(),
    products: products.map((p) => p.toJSON()),
    variants: variants.map((v) => v.toJSON()),
    customers: customers.map((c) => c.toJSON()),
  };
}

export async function getSyncStatus(businessId, deviceId) {
  const lastOp = await SyncOperation.findOne({ businessId, deviceId }).sort({ createdAt: -1 });
  return {
    deviceId: deviceId || 'unknown',
    lastSyncedAt: lastOp?.createdAt || null,
    serverTime: new Date().toISOString(),
  };
}
