import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as settingsService from './settings.service.js';

export const get = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Settings fetched', data: { settings } });
});

export const update = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 200, message: 'Settings updated', data: { settings } });
});
