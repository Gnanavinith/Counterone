import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as returnService from './return.service.js';

export const list = asyncHandler(async (req, res) => {
  const returns = await returnService.listReturns(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Returns fetched', data: { returns } });
});

export const create = asyncHandler(async (req, res) => {
  const result = await returnService.createReturn(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 201, message: 'Return processed', data: result });
});
