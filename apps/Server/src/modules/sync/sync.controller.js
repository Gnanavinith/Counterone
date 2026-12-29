import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as syncService from './sync.service.js';

export const push = asyncHandler(async (req, res) => {
  const data = await syncService.pushOperations(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Sync push processed', data });
});

export const pull = asyncHandler(async (req, res) => {
  const data = await syncService.pullChanges(req.tenant.businessId, req.query);
  return sendSuccess(res, { statusCode: 200, message: 'Sync pull completed', data });
});

export const status = asyncHandler(async (req, res) => {
  const data = await syncService.getSyncStatus(
    req.tenant.businessId,
    req.headers['x-device-id']
  );
  return sendSuccess(res, { statusCode: 200, message: 'Sync status fetched', data });
});
