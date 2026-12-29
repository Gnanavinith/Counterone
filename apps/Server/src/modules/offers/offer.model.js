import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const offerSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    name: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, required: true, trim: true, uppercase: true, maxlength: 32 },
    discountType: { type: String, enum: ['percent', 'flat', 'bogo'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minPurchasePaise: { type: Number, default: 0, min: 0 },
    maxDiscountPaise: { type: Number, default: 0, min: 0 },
    validFrom: { type: Date, default: Date.now },
    validTo: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

offerSchema.index({ businessId: 1, code: 1 }, { unique: true });

export const Offer = mongoose.model('Offer', offerSchema);
