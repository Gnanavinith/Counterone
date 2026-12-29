import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { validate } from '../../middleware/validate.js';
import * as expenseController from './expense.controller.js';

const expenseSchema = z.object({
  category: z.string().trim().min(1),
  description: z.string().trim().min(1).max(500),
  amountPaise: z.number().int().positive(),
  paymentMethod: z.string().trim().min(1),
  expenseDate: z.string().datetime().optional(),
  receiptUrl: z.string().url().optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', expenseController.list);
router.post('/', validate(expenseSchema), expenseController.create);

export default router;
