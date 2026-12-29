import bcrypt from 'bcryptjs';
import { User } from '../auth/user.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { AuditLog } from '../audit/auditLog.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit/audit.service.js';

const ADMIN_ALLOWED_TARGET_ROLES = new Set([
  'manager',
  'cashier',
  'inventory_clerk',
  'accountant',
]);

function assertCanManageTarget(actor, targetRole) {
  if (!actor) throw new ApiError(401, 'Authentication required');
  if (actor.role === 'owner') return;
  if (actor.role === 'admin') {
    if (!ADMIN_ALLOWED_TARGET_ROLES.has(targetRole)) {
      throw new ApiError(403, 'Admin can only manage roles below Admin');
    }
    return;
  }
  throw new ApiError(403, 'Insufficient permissions to manage staff');
}

export async function listEmployees(
  businessId,
  actor,
  { search, branchId, role, status = 'all' } = {}
) {
  const filter = { businessId };
  if (status === 'active') filter.isActive = true;
  else if (status === 'inactive') filter.isActive = false;

  if (role) filter.role = role;
  if (branchId) filter.branchIds = branchId;

  if (search) {
    const regex = { $regex: search.trim(), $options: 'i' };
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  // Admin cannot manage Owner or other Admins; filter out Owner for Admin view or mark read-only
  if (actor?.role === 'admin') {
    filter.role = role
      ? ADMIN_ALLOWED_TARGET_ROLES.has(role)
        ? role
        : '__none__'
      : { $in: Array.from(ADMIN_ALLOWED_TARGET_ROLES) };
  }

  const users = await User.find(filter)
    .populate('branchIds', 'name code')
    .sort({ isActive: -1, createdAt: -1 });
  return users.map((u) => u.toJSON());
}

export async function getEmployeeById(businessId, actor, employeeId) {
  const user = await User.findOne({ _id: employeeId, businessId }).populate(
    'branchIds',
    'name code'
  );
  if (!user) throw new ApiError(404, 'Staff member not found');

  if (actor?.role === 'admin' && !ADMIN_ALLOWED_TARGET_ROLES.has(user.role)) {
    throw new ApiError(403, 'Admin can only view staff roles below Admin');
  }

  const [invoices, activityLogs] = await Promise.all([
    Invoice.find({
      businessId,
      createdBy: user._id,
      status: { $nin: ['cancelled', 'held'] },
    })
      .populate('customerId', 'name phone')
      .sort({ issuedAt: -1 })
      .limit(50),
    AuditLog.find({ businessId, userId: user._id })
      .populate('branchId', 'name code')
      .sort({ createdAt: -1 })
      .limit(50),
  ]);

  const totalSalesPaise = invoices.reduce((sum, inv) => sum + (inv.grandTotalPaise || 0), 0);

  return {
    employee: user.toJSON(),
    sales: {
      billCount: invoices.length,
      totalSalesPaise,
      invoices: invoices.map((i) => i.toJSON()),
    },
    activityLogs: activityLogs.map((l) => l.toJSON()),
  };
}

export async function createEmployee(
  businessId,
  actor,
  { name, email, phone, password, role, branchIds, maxDiscountPercent }
) {
  assertCanManageTarget(actor, role);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An employee with this email already exists');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    businessId,
    name,
    email,
    phone,
    passwordHash,
    role,
    maxDiscountPercent: Number(maxDiscountPercent || 0),
    branchIds: branchIds || [],
  });
  const populated = await User.findById(user._id).populate('branchIds', 'name code');
  return populated.toJSON();
}

export async function updateEmployee(businessId, actor, employeeId, updates) {
  const target = await User.findOne({ _id: employeeId, businessId });
  if (!target) throw new ApiError(404, 'Employee not found');

  assertCanManageTarget(actor, target.role);
  if (updates.role) {
    assertCanManageTarget(actor, updates.role);
  }

  const allowed = ['name', 'phone', 'email', 'role', 'branchIds', 'maxDiscountPercent', 'isActive'];
  const payload = {};
  for (const key of allowed) {
    if (updates[key] !== undefined) payload[key] = updates[key];
  }

  const user = await User.findOneAndUpdate({ _id: employeeId, businessId }, payload, {
    new: true,
    runValidators: true,
  }).populate('branchIds', 'name code');
  return user.toJSON();
}

export async function resetEmployeePassword(businessId, actor, employeeId, newPassword) {
  const target = await User.findOne({ _id: employeeId, businessId });
  if (!target) throw new ApiError(404, 'Employee not found');

  assertCanManageTarget(actor, target.role);

  target.passwordHash = await bcrypt.hash(newPassword, 12);
  await target.save();

  await logAudit({
    businessId,
    userId: actor.id,
    action: 'password_reset',
    entity: 'User',
    entityId: target._id,
    details: { targetEmail: target.email },
  });

  return { reset: true, id: target._id.toString() };
}
