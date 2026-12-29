import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { resolveBranchFilter } from '../../middleware/tenantScope.js';
import * as purchaseService from './purchase.service.js';

export const list = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const purchases = await purchaseService.listPurchases(req.tenant.businessId, { branchFilter });
  return sendSuccess(res, { statusCode: 200, message: 'Purchases fetched', data: { purchases } });
});

export const create = asyncHandler(async (req, res) => {
  const purchase = await purchaseService.createPurchase(
    req.tenant.businessId,
    req.user.id,
    req.body,
    req.user.role
  );
  return sendSuccess(res, { statusCode: 201, message: 'Purchase recorded', data: { purchase } });
});

export const returnItems = asyncHandler(async (req, res) => {
  const result = await purchaseService.createPurchaseReturn(
    req.tenant.businessId,
    req.user.id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Purchase return processed', data: result });
});
