import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, paymentSchema } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as paymentController from './payment.controller.js';

const razorpayOrderSchema = z.object({
  amountPaise: z.number().int().positive(),
  receipt: z.string().min(1).max(40),
});

const razorpayVerifySchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
});

const router = Router();
router.use(authenticate, tenantScope);

router.post(
  '/razorpay/order',
  authorize(PERMISSIONS.PAYMENT_CREATE),
  validate(razorpayOrderSchema),
  paymentController.createOrder
);
router.post(
  '/razorpay/verify',
  authorize(PERMISSIONS.PAYMENT_CREATE),
  validate(razorpayVerifySchema),
  paymentController.verifyOrder
);
router.post(
  '/',
  authorize(PERMISSIONS.PAYMENT_CREATE),
  validate(paymentSchema),
  paymentController.create
);

export default router;
