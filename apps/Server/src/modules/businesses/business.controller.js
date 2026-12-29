import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as businessService from './business.service.js';

export const getCurrentBusiness = asyncHandler(async (req, res) => {
  const business = await businessService.getBusinessById(req.tenant.businessId);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Business profile fetched',
    data: { business },
  });
});

export const updateCurrentBusiness = asyncHandler(async (req, res) => {
  const business = await businessService.updateBusinessById(req.tenant.businessId, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Business profile updated',
    data: { business },
  });
});
