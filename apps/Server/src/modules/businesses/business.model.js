import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const businessSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    tradeName: { type: String, trim: true, maxlength: 150 },
    businessType: { type: String, trim: true, default: 'Retail Store' },
    gstin: { type: String, trim: true, uppercase: true },
    pan: { type: String, trim: true, uppercase: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    state: { type: String, trim: true },
    pinCode: { type: String, trim: true },
    subscriptionPlan: { type: String, default: 'starter' },
    subscriptionStatus: {
      type: String,
      enum: ['trial', 'active', 'past_due', 'cancelled'],
      default: 'trial',
    },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

export const Business = mongoose.model('Business', businessSchema);
