import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as supplierController from './supplier.controller.js';

const supplierSchema = z.object({
  name: z.string().trim().min(1).max(150),
  contactPerson: z.string().trim().max(120).optional().or(z.literal('')),
  phone: z.string().trim().min(7).max(15),
  email: z.string().trim().email().optional().or(z.literal('')),
  gstin: z.string().trim().max(15).optional().or(z.literal('')),
  address: z.string().trim().max(300).optional().or(z.literal('')),
  city: z.string().trim().max(80).optional().or(z.literal('')),
  state: z.string().trim().max(80).optional().or(z.literal('')),
  paymentTerms: z.string().trim().max(80).optional().or(z.literal('')),
  openingBalancePaise: z.number().int().min(0).optional().default(0),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

const updateSupplierSchema = supplierSchema.partial().extend({
  isActive: z.boolean().optional(),
});

const paySchema = z.object({
  amountPaise: z.number().int().positive(),
  method: z.enum(['cash', 'upi', 'bank_transfer', 'card', 'cheque']).optional().default('bank_transfer'),
  reference: z.string().trim().max(100).optional().or(z.literal('')),
  notes: z.string().trim().max(300).optional().or(z.literal('')),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.PURCHASE_READ), supplierController.list);
router.post(
  '/',
  authorize(PERMISSIONS.PURCHASE_WRITE),
  validate(supplierSchema),
  supplierController.create
);
router.get('/:id', authorize(PERMISSIONS.PURCHASE_READ), supplierController.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.PURCHASE_WRITE),
  validate(updateSupplierSchema),
  supplierController.update
);
router.post(
  '/:id/payments',
  authorize(PERMISSIONS.SUPPLIER_PAYMENT),
  validate(paySchema),
  supplierController.pay
);

export default router;
