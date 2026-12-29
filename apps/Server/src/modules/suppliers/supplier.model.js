import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const supplierSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    code: { type: String, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    contactPerson: { type: String, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, trim: true, lowercase: true },
    gstin: { type: String, trim: true, uppercase: true, maxlength: 15 },
    address: { type: String, trim: true, maxlength: 300 },
    city: { type: String, trim: true, maxlength: 80 },
    state: { type: String, trim: true, maxlength: 80 },
    paymentTerms: { type: String, trim: true, maxlength: 80 },
    openingBalancePaise: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true, maxlength: 1000 },
    totalPurchasesPaise: { type: Number, default: 0, min: 0 },
    outstandingPaise: { type: Number, default: 0, min: 0 },
    poCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  COMMON_SCHEMA_OPTIONS
);

supplierSchema.index({ businessId: 1, name: 1 });

export const Supplier = mongoose.model('Supplier', supplierSchema);
