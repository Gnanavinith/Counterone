import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as branchController from './branch.controller.js';

const createBranchSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(16),
  type: z.enum(['retail', 'warehouse']).default('retail'),
  gstin: z.string().trim().max(15).optional().or(z.literal('')),
  invoicePrefix: z.string().trim().max(8).optional().or(z.literal('')),
  printerPaperWidthMm: z.union([z.literal(58), z.literal(80)]).optional().default(80),
  phone: z.string().trim().optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  address: z.string().trim().optional(),
  managerName: z.string().trim().optional(),
});

const updateBranchSchema = createBranchSchema.partial().extend({
  isActive: z.boolean().optional(),
});

const router = Router();

router.use(authenticate, tenantScope);

router.get('/', branchController.list);
router.post(
  '/',
  authorize(PERMISSIONS.BRANCH_MANAGE),
  validate(createBranchSchema),
  branchController.create
);
router.patch(
  '/:id',
  authorize(PERMISSIONS.BRANCH_MANAGE),
  validate(updateBranchSchema),
  branchController.update
);

export default router;
