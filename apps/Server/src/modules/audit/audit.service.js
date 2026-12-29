import { AuditLog } from './auditLog.model.js';

export async function logAudit({
  businessId,
  branchId,
  userId,
  action,
  entity,
  entityId,
  details = {},
  session,
}) {
  if (!businessId || !userId) return null;
  const [doc] = await AuditLog.create(
    [
      {
        businessId,
        branchId: branchId || undefined,
        userId,
        action,
        entity,
        entityId: entityId ? String(entityId) : undefined,
        details,
      },
    ],
    session ? { session } : undefined
  );
  return doc;
}

export async function listAuditLogs(businessId, { action, branchId, limit = 50 } = {}) {
  const filter = { businessId };
  if (action) filter.action = action;
  if (branchId) filter.branchId = branchId;

  const logs = await AuditLog.find(filter)
    .populate('userId', 'name role email')
    .populate('branchId', 'name code')
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  return logs.map((l) => l.toJSON());
}
