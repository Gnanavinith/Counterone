import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import * as notificationController from './notification.controller.js';

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', notificationController.list);
router.patch('/read-all', notificationController.markAllRead);

export default router;
