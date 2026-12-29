import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope, resolveBranchFilter } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as counterService from './counter.service.js';

const openSchema = z.object({
  branchId: z.string().min(1),
  counterName: z.string().trim().max(40).optional(),
  openingCashPaise: z.number().int().min(0),
});

const closeSchema = z.object({
  countedCashPaise: z.number().int().min(0),
  notes: z.string().trim().max(300).optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get(
  '/current',
  authorize(PERMISSIONS.COUNTER_MANAGE),
  asyncHandler(async (req, res) => {
    const counter = await counterService.getCurrentCounter(req.tenant.businessId, {
      branchId: req.query.branchId,
      userId: req.user.id,
    });
    return sendSuccess(res, { statusCode: 200, message: 'Current counter fetched', data: { counter } });
  })
);

router.get(
  '/',
  authorize(PERMISSIONS.COUNTER_MANAGE),
  asyncHandler(async (req, res) => {
    const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
    const counters = await counterService.listCounters(req.tenant.businessId, { branchFilter });
    return sendSuccess(res, { statusCode: 200, message: 'Counters fetched', data: { counters } });
  })
);

router.post(
  '/open',
  authorize(PERMISSIONS.COUNTER_MANAGE),
  validate(openSchema),
  asyncHandler(async (req, res) => {
    const counter = await counterService.openCounter(
      req.tenant.businessId,
      req.user.id,
      req.body
    );
    return sendSuccess(res, { statusCode: 201, message: 'Counter opened', data: { counter } });
  })
);

router.post(
  '/:id/close',
  authorize(PERMISSIONS.COUNTER_MANAGE),
  validate(closeSchema),
  asyncHandler(async (req, res) => {
    const counter = await counterService.closeCounter(
      req.tenant.businessId,
      req.user.id,
      req.params.id,
      req.body,
      req.user.role
    );
    return sendSuccess(res, { statusCode: 200, message: 'Counter closed', data: { counter } });
  })
);

export default router;
