import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as purchaseController from './purchase.controller.js';

const purchaseSchema = z.object({
  branchId: z.string().min(1),
  supplierId: z.string().min(1),
  purchaseInvoiceNo: z.string().trim().min(1),
  discountPaise: z.number().int().nonnegative().default(0),
  paidPaise: z.number().int().nonnegative().default(0),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        qty: z.number().int().positive(),
        costPricePaise: z.number().int().nonnegative(),
        gstRatePercent: z.number().min(0).max(28).default(5),
      })
    )
    .min(1),
});

const purchaseReturnSchema = z.object({
  reason: z.string().trim().min(3).max(300),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        qty: z.number().int().positive(),
        costPricePaise: z.number().int().nonnegative().default(0),
      })
    )
    .min(1),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.PURCHASE_READ), purchaseController.list);
router.post(
  '/',
  authorize(PERMISSIONS.PURCHASE_WRITE),
  validate(purchaseSchema),
  purchaseController.create
);
router.post(
  '/:id/return',
  authorize(PERMISSIONS.PURCHASE_WRITE),
  validate(purchaseReturnSchema),
  purchaseController.returnItems
);

export default router;
