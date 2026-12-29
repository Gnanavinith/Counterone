import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

export const NOTIFICATION_TYPES = Object.freeze([
  'low_stock',
  'transfer',
  'approval',
  'customer_due',
  'supplier_due',
  'counter_mismatch',
  'bill_cancelled',
  'sync_failure',
  // Legacy types kept for backward compatibility
  'sale',
  'payment',
  'purchase',
  'return',
  'sync',
]);

const notificationSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', index: true },
    branchIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Branch', index: true }],
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    requiredPermission: { type: String, trim: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, trim: true, maxlength: 300, default: '' },
    link: { type: String, trim: true, default: '/notifications' },
    entityType: { type: String, trim: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant' },
    dedupKey: { type: String, trim: true, index: true },
    isActive: { type: Boolean, default: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // Legacy shared field (no longer used for per-user read tracking)
    isRead: { type: Boolean, default: false },
  },
  COMMON_SCHEMA_OPTIONS
);

notificationSchema.index({ businessId: 1, createdAt: -1 });
notificationSchema.index({ businessId: 1, branchId: 1, variantId: 1, type: 1, isActive: 1 });
notificationSchema.index(
  { businessId: 1, dedupKey: 1 },
  {
    unique: true,
    partialFilterExpression: { dedupKey: { $type: 'string' }, isActive: true },
  }
);

export const Notification = mongoose.model('Notification', notificationSchema);
