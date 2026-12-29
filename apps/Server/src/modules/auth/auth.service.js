import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { ROLES } from '@garment-suite/shared';
import { ApiError } from '../../utils/ApiError.js';
import { Business } from '../businesses/business.model.js';
import { Branch } from '../branches/branch.model.js';
import { User } from './user.model.js';
import { Session } from './session.model.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from './token.service.js';

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function createAuthSession(user, deviceId = 'web', userAgent = '') {
  const tempToken = crypto.randomBytes(32).toString('hex');
  const session = await Session.create({
    userId: user._id,
    businessId: user.businessId,
    refreshTokenHash: hashToken(tempToken),
    deviceId,
    userAgent,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, session._id);
  session.refreshTokenHash = hashToken(refreshToken);
  await session.save();

  return { accessToken, refreshToken };
}

export async function registerBusinessOwner({
  name,
  email,
  password,
  businessName,
  phone,
  businessType,
}) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const business = await Business.create({
    name: businessName,
    tradeName: businessName,
    businessType: businessType || 'Retail Store',
    phone,
    email,
  });

  const mainBranch = await Branch.create({
    businessId: business._id,
    name: 'Main Flagship',
    code: 'MAIN',
    type: 'retail',
    isMain: true,
  });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    businessId: business._id,
    branchIds: [mainBranch._id],
    name,
    email,
    phone,
    passwordHash,
    role: ROLES.OWNER,
  });

  const tokens = await createAuthSession(user);
  return {
    user: user.toJSON(),
    business: business.toJSON(),
    branch: mainBranch.toJSON(),
    ...tokens,
  };
}

export async function loginUser({ email, password, deviceId, userAgent }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const [tokens, business, branches] = await Promise.all([
    createAuthSession(user, deviceId, userAgent),
    Business.findById(user.businessId),
    Branch.find({ businessId: user.businessId, isActive: true }).sort({ isMain: -1, name: 1 }),
  ]);
  const safeUser = user.toJSON();
  delete safeUser.passwordHash;

  return {
    user: safeUser,
    business: business ? business.toJSON() : null,
    branches: branches.map((b) => b.toJSON()),
    ...tokens,
  };
}

export async function rotateRefreshToken(refreshToken) {
  const payload = verifyRefreshToken(refreshToken);
  const session = await Session.findById(payload.sid);

  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    throw new ApiError(401, 'Refresh session is invalid or revoked');
  }

  if (session.refreshTokenHash !== hashToken(refreshToken)) {
    session.revokedAt = new Date();
    await session.save();
    throw new ApiError(401, 'Refresh token reuse detected');
  }

  const user = await User.findById(session.userId);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account is inactive');
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user, session._id);
  session.refreshTokenHash = hashToken(newRefreshToken);
  session.expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
  await session.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logoutSession(refreshToken) {
  if (!refreshToken) return;
  try {
    const payload = verifyRefreshToken(refreshToken);
    await Session.findByIdAndUpdate(payload.sid, { revokedAt: new Date() });
  } catch {
    // Ignore invalid token on logout
  }
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  const [business, branches] = await Promise.all([
    Business.findById(user.businessId),
    Branch.find({ businessId: user.businessId, isActive: true }).sort({ isMain: -1, name: 1 }),
  ]);
  return {
    user: user.toJSON(),
    business: business ? business.toJSON() : null,
    branches: branches.map((b) => b.toJSON()),
  };
}
