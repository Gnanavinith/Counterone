import { Router } from 'express';
import { syncPushSchema } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { validate } from '../../middleware/validate.js';
import * as syncController from './sync.controller.js';

const router = Router();
router.use(authenticate, tenantScope);

router.post('/push', validate(syncPushSchema), syncController.push);
router.get('/pull', syncController.pull);
router.get('/status', syncController.status);

export default router;
