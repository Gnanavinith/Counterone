import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as inventoryService from './inventory.service.js';

export const list = asyncHandler(async (req, res) => {
  const items = await inventoryService.listInventory(req.tenant.businessId, {
    ...req.query,
    role: req.user?.role,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory fetched',
    data: { items },
  });
});

export const adjust = asyncHandler(async (req, res) => {
  const result = await inventoryService.adjustStock({
    businessId: req.tenant.businessId,
    userId: req.user.id,
    ...req.body,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Stock adjusted',
    data: result,
  });
});

export const history = asyncHandler(async (req, res) => {
  const movements = await inventoryService.listStockMovements(req.tenant.businessId, req.query);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Stock movements fetched',
    data: { movements },
  });
});
