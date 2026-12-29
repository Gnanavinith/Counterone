import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const brandSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    name: { type: String, required: true, trim: true, maxlength: 100 },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

brandSchema.index({ businessId: 1, name: 1 }, { unique: true });

export const Brand = mongoose.model('Brand', brandSchema);
