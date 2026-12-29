import { Router } from 'express';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import * as businessController from './business.controller.js';

const router = Router();

router.use(authenticate, tenantScope);

router.get('/me', businessController.getCurrentBusiness);
router.patch(
  '/me',
  authorize(PERMISSIONS.BUSINESS_MANAGE),
  businessController.updateCurrentBusiness
);

export default router;
