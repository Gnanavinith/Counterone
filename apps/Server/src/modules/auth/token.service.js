import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id || user._id.toString(),
      businessId: user.businessId.toString(),
      branchIds: (user.branchIds || []).map((b) => b.toString()),
      role: user.role,
    },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenExpiresIn }
  );
}

export function signRefreshToken(user, sessionId) {
  return jwt.sign(
    {
      sub: user.id || user._id.toString(),
      sid: sessionId.toString(),
    },
    env.jwtRefreshSecret,
    { expiresIn: env.refreshTokenExpiresIn }
  );
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.jwtAccessSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token');
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.jwtRefreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
}
