import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { validate } from '../../middleware/validate.js';
import * as offerController from './offer.controller.js';

const offerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(2).max(32),
  discountType: z.enum(['percent', 'flat', 'bogo']),
  discountValue: z.number().nonnegative(),
  minPurchasePaise: z.number().int().nonnegative().default(0),
  maxDiscountPaise: z.number().int().nonnegative().default(0),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', offerController.list);
router.post('/', validate(offerSchema), offerController.create);
router.patch('/:id/toggle', offerController.toggle);

export default router;
