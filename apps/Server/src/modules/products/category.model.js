import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const categorySchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    name: { type: String, required: true, trim: true, maxlength: 100 },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

categorySchema.index({ businessId: 1, name: 1 }, { unique: true });

export const Category = mongoose.model('Category', categorySchema);
