import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const inventorySchema = new mongoose.Schema(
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
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Variant',
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, default: 5 },
  },
  COMMON_SCHEMA_OPTIONS
);

inventorySchema.index({ businessId: 1, branchId: 1, variantId: 1 }, { unique: true });

export const Inventory = mongoose.model('Inventory', inventorySchema);
