import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const stockMovementSchema = new mongoose.Schema(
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
    type: {
      type: String,
      enum: ['opening', 'sale', 'purchase', 'adjustment', 'transfer_in', 'transfer_out', 'return'],
      required: true,
    },
    quantityDelta: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    referenceId: { type: String, trim: true },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

stockMovementSchema.index({ businessId: 1, variantId: 1, createdAt: -1 });

export const StockMovement = mongoose.model('StockMovement', stockMovementSchema);
