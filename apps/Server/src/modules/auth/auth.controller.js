import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerBusinessOwner(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Business and owner account registered',
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser({
    ...req.body,
    deviceId: req.headers['x-device-id'] || 'web',
    userAgent: req.headers['user-agent'] || '',
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful',
    data: result,
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await authService.rotateRefreshToken(req.body.refreshToken);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Token refreshed',
    data: result,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutSession(req.body?.refreshToken);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
  });
});

export const me = asyncHandler(async (req, res) => {
  const data = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Current user fetched',
    data,
  });
});
