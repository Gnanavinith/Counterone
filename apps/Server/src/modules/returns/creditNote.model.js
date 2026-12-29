import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const creditNoteSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    returnId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesReturn', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    code: { type: String, required: true, trim: true },
    amountPaise: { type: Number, required: true, min: 0 },
    balancePaise: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date },
  },
  COMMON_SCHEMA_OPTIONS
);

export const CreditNote = mongoose.model('CreditNote', creditNoteSchema);
