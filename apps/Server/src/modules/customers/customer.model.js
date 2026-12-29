import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const customerSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    clientUuid: { type: String, trim: true },
    type: { type: String, enum: ['retail', 'wholesale'], default: 'retail' },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, trim: true, lowercase: true },
    gstin: { type: String, trim: true, uppercase: true, maxlength: 15 },
    state: { type: String, trim: true, maxlength: 60 },
    address: { type: String, trim: true, maxlength: 300 },
    priceLevel: { type: String, enum: ['retail', 'wholesale'], default: 'retail' },
    tier: { type: String, enum: ['regular', 'silver', 'gold', 'platinum'], default: 'regular' },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    totalSpentPaise: { type: Number, default: 0, min: 0 },
    outstandingPaise: { type: Number, default: 0, min: 0 },
    creditLimitPaise: { type: Number, default: 0, min: 0 },
    creditDueDays: { type: Number, default: 0, min: 0 },
    ordersCount: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true, maxlength: 1000 },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

customerSchema.index({ businessId: 1, phone: 1 });
customerSchema.index({ businessId: 1, clientUuid: 1 }, { unique: true, sparse: true });

export const Customer = mongoose.model('Customer', customerSchema);
