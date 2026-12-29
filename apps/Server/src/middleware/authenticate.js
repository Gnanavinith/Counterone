import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../modules/auth/token.service.js';

export function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required'));
  }

  const token = header.slice(7).trim();
  const payload = verifyAccessToken(token);

  req.user = {
    id: payload.sub,
    businessId: payload.businessId,
    branchIds: payload.branchIds || [],
    role: payload.role,
  };

  return next();
}
