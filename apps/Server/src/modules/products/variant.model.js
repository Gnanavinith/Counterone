import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const wholesaleSlabSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    pricePaise: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 64 },
    barcode: { type: String, trim: true, maxlength: 64 },
    size: { type: String, trim: true, default: '', maxlength: 20 },
    color: { type: String, trim: true, default: '', maxlength: 40 },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    unit: { type: String, trim: true, default: 'pcs', maxlength: 16 },
    mrpPaise: { type: Number, required: true, min: 0 },
    sellingPricePaise: { type: Number, required: true, min: 0 },
    wholesalePricePaise: { type: Number, min: 0, default: 0 },
    minWholesaleQty: { type: Number, min: 1, default: 1 },
    wholesaleSlabs: { type: [wholesaleSlabSchema], default: [] },
    costPricePaise: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

variantSchema.index({ businessId: 1, sku: 1 }, { unique: true });
variantSchema.index(
  { businessId: 1, barcode: 1 },
  { unique: true, partialFilterExpression: { barcode: { $type: 'string', $gt: '' } } }
);

export const Variant = mongoose.model('Variant', variantSchema);
