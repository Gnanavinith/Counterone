import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const returnSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    originalInvoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      index: true,
    },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    type: { type: String, enum: ['return', 'exchange'], default: 'return' },
    reason: { type: String, trim: true },
    refundAmountPaise: { type: Number, required: true, min: 0 },
    refundMethod: { type: String, enum: ['cash', 'upi', 'store_credit', 'even_exchange'], default: 'cash' },
    items: [
      {
        variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
        qty: { type: Number, required: true, min: 1 },
        unitPricePaise: { type: Number, required: true, min: 0 },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

export const SalesReturn = mongoose.model('SalesReturn', returnSchema);
