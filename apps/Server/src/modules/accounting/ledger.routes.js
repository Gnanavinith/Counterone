import { Router } from 'express';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import * as ledgerController from './ledger.controller.js';

const router = Router();
router.use(authenticate, tenantScope);

router.get('/gst-summary', authorize(PERMISSIONS.REPORT_READ), ledgerController.gstSummary);
router.get('/ledgers', authorize(PERMISSIONS.REPORT_READ), ledgerController.list);

export default router;
