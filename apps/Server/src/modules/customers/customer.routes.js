import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, customerSchema } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as customerController from './customer.controller.js';

const duePaymentSchema = z.object({
  amountPaise: z.number().int().positive(),
  notes: z.string().trim().max(200).optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.CUSTOMER_READ), customerController.list);
router.post(
  '/',
  authorize(PERMISSIONS.CUSTOMER_WRITE),
  validate(customerSchema),
  customerController.create
);
router.get('/:id', authorize(PERMISSIONS.CUSTOMER_READ), customerController.getById);
router.patch('/:id', authorize(PERMISSIONS.CUSTOMER_WRITE), customerController.update);
router.post(
  '/:id/payments',
  authorize(PERMISSIONS.PAYMENT_CREATE),
  validate(duePaymentSchema),
  customerController.payDue
);

export default router;
