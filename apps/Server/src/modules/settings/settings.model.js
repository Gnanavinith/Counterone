import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const gstRuleSchema = new mongoose.Schema(
  {
    categoryId: { type: String, trim: true, default: '' },
    hsnCode: { type: String, required: true, trim: true, default: '*' },
    minPaise: { type: Number, default: 0, min: 0 },
    maxPaise: { type: Number, default: null },
    gstRatePercent: { type: Number, required: true, min: 0, max: 28 },
  },
  { _id: false }
);

const DEFAULT_GST_RULES = [
  { categoryId: '', hsnCode: '*', minPaise: 0, maxPaise: 250000, gstRatePercent: 5 },
  { categoryId: '', hsnCode: '*', minPaise: 250001, maxPaise: null, gstRatePercent: 18 },
];

const settingsSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
    },
    invoicePrefix: { type: String, default: 'GS', maxlength: 8 },
    defaultGstRatePercent: { type: Number, default: 5, min: 0, max: 28 },
    gstRules: { type: [gstRuleSchema], default: () => DEFAULT_GST_RULES },
    isTaxInclusive: { type: Boolean, default: true },
    allowNegativeStock: { type: Boolean, default: false },
    printerPaperWidthMm: { type: Number, enum: [58, 80], default: 80 },
    invoiceFooterGreeting: {
      type: String,
      default: 'Thank you for shopping with Garment Suite!',
    },
    invoiceTerms: { type: String, default: 'Goods once sold can be exchanged within 7 days.' },
    notificationPrefs: {
      lowStock: { type: Boolean, default: true },
      newSales: { type: Boolean, default: true },
      paymentReceived: { type: Boolean, default: true },
      syncAlerts: { type: Boolean, default: true },
    },
  },
  COMMON_SCHEMA_OPTIONS
);

export const BusinessSettings = mongoose.model('BusinessSettings', settingsSchema);
