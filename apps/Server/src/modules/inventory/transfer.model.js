import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const transferItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
    sku: { type: String, trim: true },
    name: { type: String, trim: true },
    qty: { type: Number, required: true, min: 1 },
    receivedQty: { type: Number, default: 0, min: 0 },
    shortageQty: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const transferSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    transferNumber: { type: String, required: true, trim: true },
    fromBranchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    toBranchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    status: {
      type: String,
      enum: ['requested', 'approved', 'dispatched', 'received'],
      default: 'requested',
    },
    items: { type: [transferItemSchema], required: true },
    notes: { type: String, trim: true, maxlength: 300 },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    dispatchedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    dispatchedAt: { type: Date },
    receivedAt: { type: Date },
  },
  COMMON_SCHEMA_OPTIONS
);

transferSchema.index({ businessId: 1, createdAt: -1 });

export const StockTransfer = mongoose.model('StockTransfer', transferSchema);
