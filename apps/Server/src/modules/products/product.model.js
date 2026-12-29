import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const productSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1000 },
    productType: {
      type: String,
      enum: ['single', 'size_color', 'custom'],
      default: 'size_color',
    },
    customAttributes: { type: [String], default: [] },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
    hsnCode: { type: String, trim: true, maxlength: 8 },
    gstRatePercent: { type: Number, min: 0, max: 28, default: 5 },
    unit: { type: String, trim: true, default: 'pcs' },
    fabric: { type: String, trim: true },
    style: { type: String, trim: true },
    season: { type: String, trim: true },
    images: [{ publicId: String, secureUrl: String }],
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

productSchema.index({ businessId: 1, name: 1 });

export const Product = mongoose.model('Product', productSchema);
