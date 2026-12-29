import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const notificationSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: ['low_stock', 'sale', 'payment', 'purchase', 'return', 'sync'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
  },
  COMMON_SCHEMA_OPTIONS
);

notificationSchema.index({ businessId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
