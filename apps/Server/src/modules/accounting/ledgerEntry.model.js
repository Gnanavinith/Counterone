import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const ledgerEntrySchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    type: {
      type: String,
      enum: ['sales', 'purchase', 'payment', 'credit_note', 'debit_note'],
      required: true,
    },
    referenceId: { type: String, required: true },
    partyName: { type: String, trim: true },
    partyGstin: { type: String, trim: true },
    taxablePaise: { type: Number, required: true, min: 0 },
    cgstPaise: { type: Number, default: 0, min: 0 },
    sgstPaise: { type: Number, default: 0, min: 0 },
    igstPaise: { type: Number, default: 0, min: 0 },
    netPaise: { type: Number, required: true, min: 0 },
    entryDate: { type: Date, default: Date.now },
  },
  COMMON_SCHEMA_OPTIONS
);

ledgerEntrySchema.index({ businessId: 1, type: 1, entryDate: -1 });

export const LedgerEntry = mongoose.model('LedgerEntry', ledgerEntrySchema);
