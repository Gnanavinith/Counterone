import { ROLE_PERMISSIONS } from '@garment-suite/shared';
import { ApiError } from '../utils/ApiError.js';

export function authorize(...requiredPermissions) {
  return function authorizeMiddleware(req, _res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];
    const hasAll = requiredPermissions.every((perm) => userPermissions.includes(perm));

    if (!hasAll) {
      return next(new ApiError(403, 'Insufficient permissions for this action'));
    }

    return next();
  };
}
