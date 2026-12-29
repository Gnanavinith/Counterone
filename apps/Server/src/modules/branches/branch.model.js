import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const branchSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, required: true, trim: true, uppercase: true, maxlength: 16 },
    type: { type: String, enum: ['retail', 'warehouse'], default: 'retail' },
    gstin: { type: String, trim: true, uppercase: true, maxlength: 15 },
    invoicePrefix: { type: String, trim: true, uppercase: true, maxlength: 8 },
    printerPaperWidthMm: { type: Number, enum: [58, 80], default: 80 },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    managerName: { type: String, trim: true },
    isMain: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

branchSchema.index({ businessId: 1, code: 1 }, { unique: true });

export const Branch = mongoose.model('Branch', branchSchema);
