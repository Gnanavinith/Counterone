import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, ROLE_VALUES } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as employeeController from './employee.controller.js';

const createEmployeeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().or(z.literal('')),
  password: z.string().min(8),
  role: z.enum(ROLE_VALUES),
  maxDiscountPercent: z.number().min(0).max(100).optional().default(0),
  branchIds: z.array(z.string()).optional(),
});

const updateEmployeeSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().optional().or(z.literal('')),
  role: z.enum(ROLE_VALUES).optional(),
  maxDiscountPercent: z.number().min(0).max(100).optional(),
  branchIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

const resetPasswordSchema = z.object({
  newPassword: z.string().min(8),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', authorize(PERMISSIONS.EMPLOYEE_MANAGE), employeeController.list);
router.post(
  '/',
  authorize(PERMISSIONS.EMPLOYEE_MANAGE),
  validate(createEmployeeSchema),
  employeeController.create
);
router.get('/:id', authorize(PERMISSIONS.EMPLOYEE_MANAGE), employeeController.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.EMPLOYEE_MANAGE),
  validate(updateEmployeeSchema),
  employeeController.update
);
router.post(
  '/:id/reset-password',
  authorize(PERMISSIONS.EMPLOYEE_MANAGE),
  validate(resetPasswordSchema),
  employeeController.resetPassword
);

export default router;
