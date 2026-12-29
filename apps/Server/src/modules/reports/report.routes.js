import { Router } from 'express';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import * as reportController from './report.controller.js';

const router = Router();
router.use(authenticate, tenantScope);

router.get('/dashboard', authorize(PERMISSIONS.REPORT_READ), reportController.dashboard);
router.get('/sales', authorize(PERMISSIONS.REPORT_READ), reportController.sales);
router.get('/stock', authorize(PERMISSIONS.REPORT_READ), reportController.stock);
router.get('/profit', authorize(PERMISSIONS.PROFIT_REPORT_READ), reportController.profit);
router.get('/branches', authorize(PERMISSIONS.BRANCH_COMPARE_READ), reportController.branches);

export default router;
