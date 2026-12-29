import { Router } from 'express';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as auditService from './audit.service.js';

const router = Router();
router.use(authenticate, tenantScope);

router.get(
  '/',
  authorize(PERMISSIONS.AUDIT_READ),
  asyncHandler(async (req, res) => {
    const logs = await auditService.listAuditLogs(req.tenant.businessId, req.query);
    return sendSuccess(res, { statusCode: 200, message: 'Audit logs fetched', data: { logs } });
  })
);

export default router;
