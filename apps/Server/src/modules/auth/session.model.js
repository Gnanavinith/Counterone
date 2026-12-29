import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    refreshTokenHash: { type: String, required: true, index: true },
    deviceId: { type: String, trim: true, default: 'web' },
    userAgent: { type: String, trim: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  COMMON_SCHEMA_OPTIONS
);

export const Session = mongoose.model('Session', sessionSchema);
