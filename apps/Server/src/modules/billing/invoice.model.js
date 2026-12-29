import mongoose from 'mongoose';
import { INVOICE_STATUS_VALUES } from '@garment-suite/shared';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const invoiceSchema = new mongoose.Schema(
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
    clientUuid: { type: String, required: true, trim: true },
    invoiceNumber: { type: String, required: true, trim: true, maxlength: 24 },
    financialYear: { type: String, trim: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    mode: { type: String, enum: ['retail', 'wholesale'], default: 'retail' },
    documentType: { type: String, enum: ['tax_invoice', 'bill_of_supply'], default: 'tax_invoice' },
    status: { type: String, enum: INVOICE_STATUS_VALUES, default: 'issued' },
    isInterState: { type: Boolean, default: false },
    isTaxInclusive: { type: Boolean, default: true },
    grossPaise: { type: Number, required: true, min: 0 },
    itemDiscountPaise: { type: Number, default: 0, min: 0 },
    billDiscountPaise: { type: Number, default: 0, min: 0 },
    taxablePaise: { type: Number, required: true, min: 0 },
    cgstPaise: { type: Number, default: 0, min: 0 },
    sgstPaise: { type: Number, default: 0, min: 0 },
    igstPaise: { type: Number, default: 0, min: 0 },
    totalTaxPaise: { type: Number, default: 0, min: 0 },
    roundOffPaise: { type: Number, default: 0 },
    grandTotalPaise: { type: Number, required: true, min: 0 },
    paidPaise: { type: Number, default: 0, min: 0 },
    creditPaise: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
    issuedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    cancelledAt: { type: Date },
    cancelReason: { type: String, trim: true, maxlength: 300 },
  },
  COMMON_SCHEMA_OPTIONS
);

invoiceSchema.index({ businessId: 1, clientUuid: 1 }, { unique: true });
invoiceSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });

export const Invoice = mongoose.model('Invoice', invoiceSchema);
