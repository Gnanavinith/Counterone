import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as settingsController from './settings.controller.js';

const gstRuleSchema = z.object({
  categoryId: z.string().trim().max(40).optional().default(''),
  hsnCode: z.string().trim().min(1).max(16),
  minPaise: z.number().int().min(0).default(0),
  maxPaise: z.number().int().min(0).nullable().optional(),
  gstRatePercent: z.number().min(0).max(28),
});

const updateSettingsSchema = z.object({
  invoicePrefix: z.string().trim().min(1).max(8).optional(),
  defaultGstRatePercent: z.number().min(0).max(28).optional(),
  gstRules: z.array(gstRuleSchema).optional(),
  isTaxInclusive: z.boolean().optional(),
  allowNegativeStock: z.boolean().optional(),
  printerPaperWidthMm: z.union([z.literal(58), z.literal(80)]).optional(),
  invoiceFooterGreeting: z.string().trim().max(200).optional(),
  invoiceTerms: z.string().trim().max(300).optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/', settingsController.get);
router.patch(
  '/',
  authorize(PERMISSIONS.SETTINGS_MANAGE),
  validate(updateSettingsSchema),
  settingsController.update
);

export default router;
