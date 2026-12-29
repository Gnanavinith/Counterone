import { Invoice } from '../billing/invoice.model.js';
import { Purchase } from '../purchases/purchase.model.js';
import { LedgerEntry } from './ledgerEntry.model.js';

export async function getGstSummary(businessId) {
  const [invoices, purchases] = await Promise.all([
    Invoice.find({ businessId }).select('taxablePaise cgstPaise sgstPaise igstPaise totalTaxPaise'),
    Purchase.find({ businessId }).select('subtotalPaise gstPaise'),
  ]);

  const output = invoices.reduce(
    (acc, i) => ({
      taxablePaise: acc.taxablePaise + i.taxablePaise,
      cgstPaise: acc.cgstPaise + i.cgstPaise,
      sgstPaise: acc.sgstPaise + i.sgstPaise,
      igstPaise: acc.igstPaise + i.igstPaise,
      totalTaxPaise: acc.totalTaxPaise + i.totalTaxPaise,
    }),
    { taxablePaise: 0, cgstPaise: 0, sgstPaise: 0, igstPaise: 0, totalTaxPaise: 0 }
  );

  const inputTaxablePaise = purchases.reduce((sum, p) => sum + p.subtotalPaise, 0);
  const inputItcPaise = purchases.reduce((sum, p) => sum + p.gstPaise, 0);

  return {
    output,
    input: { taxablePaise: inputTaxablePaise, itcPaise: inputItcPaise },
    netPayablePaise: output.totalTaxPaise - inputItcPaise,
  };
}

export async function listLedgerEntries(businessId, { type } = {}) {
  const filter = { businessId };
  if (type) filter.type = type;
  const rows = await LedgerEntry.find(filter).sort({ entryDate: -1 }).limit(100);
  return rows.map((r) => r.toJSON());
}
