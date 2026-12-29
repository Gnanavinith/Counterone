import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope, resolveBranchFilter } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as inventoryController from './inventory.controller.js';
import * as transferService from './transfer.service.js';

const adjustSchema = z.object({
  branchId: z.string().min(1),
  variantId: z.string().min(1),
  productId: z.string().min(1),
  quantityDelta: z.number().int().refine((n) => n !== 0, 'quantityDelta cannot be zero'),
  type: z.enum(['opening', 'adjustment', 'transfer_in', 'transfer_out']).default('adjustment'),
  notes: z.string().max(300).optional(),
});

const transferSchema = z.object({
  fromBranchId: z.string().min(1),
  toBranchId: z.string().min(1),
  notes: z.string().max(300).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        sku: z.string().optional(),
        name: z.string().optional(),
        qty: z.number().int().positive(),
      })
    )
    .min(1),
});

const receiveTransferSchema = z.object({
  receivedItems: z
    .array(
      z.object({
        variantId: z.string().min(1),
        receivedQty: z.number().int().min(0),
      })
    )
    .optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.INVENTORY_READ), inventoryController.list);
router.post(
  '/adjust',
  authorize(PERMISSIONS.INVENTORY_ADJUST),
  validate(adjustSchema),
  inventoryController.adjust
);
router.get('/history', authorize(PERMISSIONS.INVENTORY_READ), inventoryController.history);

router.get(
  '/transfers',
  authorize(PERMISSIONS.INVENTORY_READ),
  asyncHandler(async (req, res) => {
    const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
    const transfers = await transferService.listTransfers(req.tenant.businessId, { branchFilter });
    return sendSuccess(res, { statusCode: 200, message: 'Transfers fetched', data: { transfers } });
  })
);

router.post(
  '/transfers',
  authorize(PERMISSIONS.TRANSFER_MANAGE),
  validate(transferSchema),
  asyncHandler(async (req, res) => {
    const transfer = await transferService.requestTransfer(
      req.tenant.businessId,
      req.user.id,
      req.body
    );
    return sendSuccess(res, { statusCode: 201, message: 'Transfer requested', data: { transfer } });
  })
);

router.post(
  '/transfers/:id/approve',
  authorize(PERMISSIONS.TRANSFER_MANAGE),
  asyncHandler(async (req, res) => {
    const transfer = await transferService.approveTransfer(
      req.tenant.businessId,
      req.user.id,
      req.params.id
    );
    return sendSuccess(res, { statusCode: 200, message: 'Transfer approved', data: { transfer } });
  })
);

router.post(
  '/transfers/:id/dispatch',
  authorize(PERMISSIONS.TRANSFER_MANAGE),
  asyncHandler(async (req, res) => {
    const transfer = await transferService.dispatchTransfer(
      req.tenant.businessId,
      req.user.id,
      req.params.id
    );
    return sendSuccess(res, { statusCode: 200, message: 'Transfer dispatched', data: { transfer } });
  })
);

router.post(
  '/transfers/:id/receive',
  authorize(PERMISSIONS.TRANSFER_MANAGE),
  validate(receiveTransferSchema),
  asyncHandler(async (req, res) => {
    const transfer = await transferService.receiveTransfer(
      req.tenant.businessId,
      req.user.id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, { statusCode: 200, message: 'Transfer received', data: { transfer } });
  })
);

export default router;
