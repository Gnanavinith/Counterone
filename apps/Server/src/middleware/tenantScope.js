import { ApiError } from '../utils/ApiError.js';

const ALL_BRANCH_ROLES = new Set(['owner', 'admin']);

export function tenantScope(req, _res, next) {
  if (!req.user?.businessId) {
    return next(new ApiError(401, 'Tenant context missing'));
  }

  if (req.params.businessId && req.params.businessId !== req.user.businessId) {
    return next(new ApiError(403, 'Cross-tenant access is forbidden'));
  }

  const assignedBranchIds = Array.isArray(req.user.branchIds)
    ? req.user.branchIds.map(String)
    : [];

  const requestedBranchId = req.query?.branchId || req.body?.branchId;
  if (
    requestedBranchId &&
    !ALL_BRANCH_ROLES.has(req.user.role) &&
    assignedBranchIds.length > 0 &&
    !assignedBranchIds.includes(String(requestedBranchId))
  ) {
    return next(new ApiError(403, 'Access to this branch is forbidden'));
  }

  req.tenant = {
    businessId: req.user.businessId,
    branchIds: assignedBranchIds,
    allBranches: ALL_BRANCH_ROLES.has(req.user.role),
  };

  return next();
}

/**
 * Resolve effective branch filter for Mongo queries.
 * Returns string (single branch) or { $in: [...] } or undefined (all branches).
 */
export function resolveBranchFilter(tenant, requestedBranchId) {
  if (requestedBranchId) return String(requestedBranchId);
  if (!tenant?.allBranches && tenant?.branchIds?.length) {
    return { $in: tenant.branchIds };
  }
  return undefined;
}
