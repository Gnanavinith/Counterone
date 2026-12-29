import mongoose from 'mongoose';
import { Invoice } from './invoice.model.js';

const counterSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    financialYear: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false }
);

counterSchema.index({ businessId: 1, financialYear: 1 }, { unique: true });

const InvoiceCounter = mongoose.model('InvoiceCounter', counterSchema);

/**
 * Indian Financial Year (April to March), e.g., 2627 for Apr 2026 - Mar 2027.
 */
export function getFinancialYearCode(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear).slice(-2)}${String(endYear).slice(-2)}`;
}

/**
 * Atomically allocate the next sequential invoice number for a business + financial year.
 */
export async function nextInvoiceNumber(
  businessId,
  { prefix = 'GS', date = new Date(), session } = {}
) {
  const fy = getFinancialYearCode(date);
  const cleanPrefix = (prefix || 'GS').toUpperCase();

  let counter = await InvoiceCounter.findOne({ businessId, financialYear: fy }).session(
    session || null
  );

  if (!counter) {
    // Seed initial counter past any pre-existing invoices for this FY
    const existingCount = await Invoice.countDocuments({
      businessId,
      invoiceNumber: new RegExp(`^${cleanPrefix}/${fy}/`),
    }).session(session || null);

    await InvoiceCounter.updateOne(
      { businessId, financialYear: fy },
      { $setOnInsert: { seq: existingCount } },
      { upsert: true, session: session || undefined }
    );
  }

  counter = await InvoiceCounter.findOneAndUpdate(
    { businessId, financialYear: fy },
    { $inc: { seq: 1 } },
    { new: true, session: session || undefined }
  );

  return {
    financialYear: fy,
    invoiceNumber: `${cleanPrefix}/${fy}/${String(counter.seq).padStart(6, '0')}`,
  };
}
