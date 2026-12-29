import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, invoiceSchema } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as invoiceController from './invoice.controller.js';

const cancelInvoiceSchema = z.object({
  reason: z.string().trim().min(3, 'Cancellation reason is required').max(300),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.INVOICE_READ), invoiceController.list);
router.post(
  '/',
  authorize(PERMISSIONS.INVOICE_CREATE),
  validate(invoiceSchema),
  invoiceController.create
);
router.get('/:id', authorize(PERMISSIONS.INVOICE_READ), invoiceController.getById);
router.post(
  '/:id/cancel',
  authorize(PERMISSIONS.INVOICE_CANCEL),
  validate(cancelInvoiceSchema),
  invoiceController.cancel
);

export default router;
