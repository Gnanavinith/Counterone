import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const expenseSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    amountPaise: { type: Number, required: true, min: 1 },
    paymentMethod: { type: String, required: true, trim: true },
    expenseDate: { type: Date, default: Date.now },
    receiptUrl: { type: String, trim: true },
    status: { type: String, enum: ['approved', 'pending'], default: 'approved' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  COMMON_SCHEMA_OPTIONS
);

expenseSchema.index({ businessId: 1, expenseDate: -1 });

export const Expense = mongoose.model('Expense', expenseSchema);
