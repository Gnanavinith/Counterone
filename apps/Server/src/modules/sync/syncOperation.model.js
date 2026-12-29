import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const syncOperationSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    deviceId: { type: String, required: true, trim: true },
    clientUuid: { type: String, required: true, trim: true },
    entity: {
      type: String,
      enum: ['invoice', 'payment', 'customer', 'stock_adjustment'],
      required: true,
    },
    action: { type: String, enum: ['create', 'update'], required: true },
    status: {
      type: String,
      enum: ['applied', 'duplicate', 'conflict', 'failed'],
      required: true,
    },
    serverId: { type: String },
    error: { type: String },
  },
  COMMON_SCHEMA_OPTIONS
);

syncOperationSchema.index({ businessId: 1, clientUuid: 1 }, { unique: true });

export const SyncOperation = mongoose.model('SyncOperation', syncOperationSchema);
