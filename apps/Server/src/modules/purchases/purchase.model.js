import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const purchaseSchema = new mongoose.Schema(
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
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    purchaseInvoiceNo: { type: String, required: true, trim: true },
    purchaseDate: { type: Date, default: Date.now },
    subtotalPaise: { type: Number, required: true, min: 0 },
    discountPaise: { type: Number, default: 0, min: 0 },
    gstPaise: { type: Number, default: 0, min: 0 },
    totalPaise: { type: Number, required: true, min: 0 },
    paidPaise: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['paid', 'partially_paid', 'unpaid'],
      default: 'unpaid',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

purchaseSchema.index({ businessId: 1, purchaseDate: -1 });

export const Purchase = mongoose.model('Purchase', purchaseSchema);
