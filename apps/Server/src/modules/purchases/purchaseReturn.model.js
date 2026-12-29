import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const purchaseReturnSchema = new mongoose.Schema(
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
    },
    purchaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    reason: { type: String, required: true, trim: true, maxlength: 300 },
    totalPaise: { type: Number, required: true, min: 0 },
    items: [
      {
        variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
        qty: { type: Number, required: true, min: 1 },
        costPricePaise: { type: Number, required: true, min: 0 },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

purchaseReturnSchema.index({ businessId: 1, supplierId: 1, createdAt: -1 });

export const PurchaseReturn = mongoose.model('PurchaseReturn', purchaseReturnSchema);
