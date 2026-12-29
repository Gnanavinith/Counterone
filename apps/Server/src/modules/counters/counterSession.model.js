import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const counterSessionSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    counterName: { type: String, trim: true, default: 'Counter 1', maxlength: 40 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    openingCashPaise: { type: Number, required: true, min: 0 },
    expectedCashPaise: { type: Number, default: 0 },
    countedCashPaise: { type: Number, min: 0 },
    differencePaise: { type: Number, default: 0 },
    notes: { type: String, trim: true, maxlength: 300 },
    openedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
  },
  COMMON_SCHEMA_OPTIONS
);

counterSessionSchema.index({ businessId: 1, branchId: 1, openedAt: -1 });

export const CounterSession = mongoose.model('CounterSession', counterSessionSchema);
