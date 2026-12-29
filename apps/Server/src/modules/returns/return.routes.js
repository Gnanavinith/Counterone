import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as returnController from './return.controller.js';

const returnSchema = z.object({
  branchId: z.string().min(1),
  originalInvoiceId: z.string().min(1),
  customerId: z.string().optional(),
  type: z.enum(['return', 'exchange']).default('return'),
  reason: z.string().trim().min(3, 'Return reason is required').max(300),
  refundAmountPaise: z.number().int().nonnegative(),
  refundMethod: z.enum(['cash', 'upi', 'store_credit', 'even_exchange']).default('cash'),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        qty: z.number().int().positive(),
        unitPricePaise: z.number().int().nonnegative(),
      })
    )
    .min(1),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.RETURN_READ), returnController.list);
router.post(
  '/',
  authorize(PERMISSIONS.RETURN_CREATE),
  validate(returnSchema),
  returnController.create
);

export default router;
