import mongoose from 'mongoose';
import { PAYMENT_METHOD_VALUES } from '@garment-suite/shared';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const paymentSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    clientUuid: { type: String, required: true, trim: true },
    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      index: true,
    },
    method: { type: String, enum: PAYMENT_METHOD_VALUES, required: true },
    amountPaise: { type: Number, required: true, min: 1 },
    reference: { type: String, trim: true },
    razorpayOrderId: { type: String, trim: true },
    razorpayPaymentId: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
    paidAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

paymentSchema.index({ businessId: 1, clientUuid: 1 }, { unique: true });

export const Payment = mongoose.model('Payment', paymentSchema);
