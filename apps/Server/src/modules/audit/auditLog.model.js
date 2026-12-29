import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const auditLogSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: {
      type: String,
      enum: [
        'price_change',
        'discount_override',
        'invoice_cancel',
        'stock_adjustment',
        'credit_override',
        'branch_transfer',
        'password_reset',
      ],
      required: true,
    },
    entity: { type: String, required: true, trim: true },
    entityId: { type: String, trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  COMMON_SCHEMA_OPTIONS
);

auditLogSchema.index({ businessId: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
