import { PERMISSIONS } from '@garment-suite/shared';
import { CounterSession } from './counterSession.model.js';
import { Payment } from '../payments/payment.model.js';
import { SalesReturn } from '../returns/return.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { createNotification } from '../notifications/notification.service.js';

async function computeExpectedCashPaise(session) {
  const branchInvoices = await Invoice.find({
    businessId: session.businessId,
    branchId: session.branchId,
    status: { $nin: ['cancelled', 'held'] },
    issuedAt: { $gte: session.openedAt },
  }).select('_id');
  const invoiceIds = branchInvoices.map((i) => i._id);

  const [cashPayments, cashReturns] = await Promise.all([
    Payment.find({
      businessId: session.businessId,
      invoiceId: { $in: invoiceIds },
      method: 'cash',
      status: 'completed',
      paidAt: { $gte: session.openedAt },
    }).select('amountPaise'),
    SalesReturn.find({
      businessId: session.businessId,
      branchId: session.branchId,
      refundMethod: 'cash',
      createdAt: { $gte: session.openedAt },
    }).select('refundAmountPaise'),
  ]);

  const cashIn = cashPayments.reduce((sum, p) => sum + (p.amountPaise || 0), 0);
  const cashOut = cashReturns.reduce((sum, r) => sum + (r.refundAmountPaise || 0), 0);
  return (session.openingCashPaise || 0) + cashIn - cashOut;
}

export async function getCurrentCounter(businessId, { branchId, userId }) {
  const filter = { businessId, status: 'open' };
  if (branchId) filter.branchId = branchId;
  if (userId) filter.userId = userId;
  const session = await CounterSession.findOne(filter)
    .populate('branchId', 'name code')
    .populate('userId', 'name role')
    .sort({ openedAt: -1 });
  if (!session) return null;
  const json = session.toJSON();
  json.expectedCashPaise = await computeExpectedCashPaise(session);
  return json;
}

export async function listCounters(businessId, { branchFilter } = {}) {
  const filter = { businessId };
  if (branchFilter) filter.branchId = branchFilter;
  const rows = await CounterSession.find(filter)
    .populate('branchId', 'name code')
    .populate('userId', 'name role')
    .sort({ openedAt: -1 })
    .limit(30);
  return rows.map((r) => r.toJSON());
}

export async function openCounter(businessId, userId, { branchId, counterName, openingCashPaise }) {
  const existing = await CounterSession.findOne({
    businessId,
    branchId,
    userId,
    status: 'open',
  });
  if (existing) {
    throw new ApiError(409, 'You already have an open counter session in this branch');
  }

  const created = await CounterSession.create({
    businessId,
    branchId,
    userId,
    counterName: counterName || 'Counter 1',
    openingCashPaise,
    expectedCashPaise: openingCashPaise,
    status: 'open',
    openedAt: new Date(),
  });
  return created.toJSON();
}

export async function closeCounter(
  businessId,
  userId,
  counterId,
  { countedCashPaise, notes },
  actorRole
) {
  const session = await CounterSession.findOne({ _id: counterId, businessId });
  if (!session) throw new ApiError(404, 'Counter session not found');
  if (session.status === 'closed') throw new ApiError(400, 'Counter is already closed');
  if (
    actorRole === 'cashier' &&
    session.userId.toString() !== String(userId)
  ) {
    throw new ApiError(403, 'Cashiers can only close their own counter session');
  }

  const expectedCashPaise = await computeExpectedCashPaise(session);
  const differencePaise = countedCashPaise - expectedCashPaise;

  session.expectedCashPaise = expectedCashPaise;
  session.countedCashPaise = countedCashPaise;
  session.differencePaise = differencePaise;
  session.notes = notes;
  session.status = 'closed';
  session.closedAt = new Date();
  await session.save();

  if (differencePaise !== 0) {
    const absRs = (Math.abs(differencePaise) / 100).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const kind = differencePaise > 0 ? 'excess' : 'shortage';
    await createNotification({
      businessId,
      branchId: session.branchId,
      type: 'counter_mismatch',
      requiredPermission: PERMISSIONS.COUNTER_MANAGE,
      title: `Counter cash ${kind}: ${session.counterName}`,
      message: `${kind === 'excess' ? 'Excess' : 'Short'} by ₹${absRs}`,
      link: '/pos',
      entityType: 'CounterSession',
      entityId: session._id,
    });
  }

  return session.toJSON();
}
