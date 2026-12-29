import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { validate } from '../../middleware/validate.js';
import * as uploadController from './upload.controller.js';

const signatureSchema = z.object({
  folder: z.enum(['products', 'variants', 'business', 'customers', 'suppliers', 'expenses']),
});

const confirmSchema = z.object({
  folder: z.enum(['products', 'variants', 'business', 'customers', 'suppliers', 'expenses']),
  publicId: z.string().min(1),
  secureUrl: z.string().url(),
  format: z.string().optional(),
  bytes: z.number().int().nonnegative().optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.post('/signature', validate(signatureSchema), uploadController.getSignature);
router.post('/confirm', validate(confirmSchema), uploadController.confirm);
router.delete('/:id', uploadController.remove);

export default router;
