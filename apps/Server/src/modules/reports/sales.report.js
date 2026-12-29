import { Invoice } from '../billing/invoice.model.js';
import { InvoiceItem } from '../billing/invoiceItem.model.js';
import { Payment } from '../payments/payment.model.js';

export async function getSalesReport(businessId, { branchFilter, from, to } = {}) {
  const filter = { businessId, status: { $nin: ['cancelled', 'held'] } };
  if (branchFilter) filter.branchId = branchFilter;
  if (from || to) {
    filter.issuedAt = {};
    if (from) filter.issuedAt.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      filter.issuedAt.$lte = end;
    }
  }

  const invoices = await Invoice.find(filter)
    .populate('createdBy', 'name role')
    .sort({ issuedAt: -1 });

  let totalSalesPaise = 0;
  let totalTaxablePaise = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;
  let totalTaxPaise = 0;

  const dayMap = new Map();
  const staffMap = new Map();

  for (const inv of invoices) {
    totalSalesPaise += inv.grandTotalPaise || 0;
    totalTaxablePaise += inv.taxablePaise || 0;
    cgstPaise += inv.cgstPaise || 0;
    sgstPaise += inv.sgstPaise || 0;
    igstPaise += inv.igstPaise || 0;
    totalTaxPaise += inv.totalTaxPaise || 0;

    const dayKey = new Date(inv.issuedAt).toISOString().slice(0, 10);
    const cur = dayMap.get(dayKey) || { date: dayKey, bills: 0, salesPaise: 0, taxPaise: 0 };
    cur.bills += 1;
    cur.salesPaise += inv.grandTotalPaise || 0;
    cur.taxPaise += inv.totalTaxPaise || 0;
    dayMap.set(dayKey, cur);

    const staffKey = inv.createdBy?._id?.toString() || 'unknown';
    const staffCur = staffMap.get(staffKey) || {
      staffName: inv.createdBy?.name || 'Staff',
      role: inv.createdBy?.role || '',
      bills: 0,
      salesPaise: 0,
    };
    staffCur.bills += 1;
    staffCur.salesPaise += inv.grandTotalPaise || 0;
    staffMap.set(staffKey, staffCur);
  }

  const invoiceIds = invoices.map((i) => i._id);
  const items = await InvoiceItem.find({ businessId, invoiceId: { $in: invoiceIds } }).select(
    'name sku qty totalPaise'
  );
  const itemMap = new Map();
  for (const it of items) {
    const key = it.sku || it.name;
    const cur = itemMap.get(key) || { sku: it.sku, name: it.name, qty: 0, salesPaise: 0 };
    cur.qty += it.qty || 0;
    cur.salesPaise += it.totalPaise || 0;
    itemMap.set(key, cur);
  }

  const payFilter = { businessId, invoiceId: { $in: invoiceIds }, status: 'completed' };
  const payments = await Payment.find(payFilter).select('method amountPaise');
  const methodMap = new Map();
  for (const p of payments) {
    methodMap.set(p.method, (methodMap.get(p.method) || 0) + p.amountPaise);
  }

  return {
    billCount: invoices.length,
    totalSalesPaise,
    totalTaxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalTaxPaise,
    byDay: Array.from(dayMap.values()).sort((a, b) => b.date.localeCompare(a.date)),
    byMethod: Array.from(methodMap.entries()).map(([method, amountPaise]) => ({
      method,
      amountPaise,
    })),
    byStaff: Array.from(staffMap.values()).sort((a, b) => b.salesPaise - a.salesPaise),
    byItem: Array.from(itemMap.values()).sort((a, b) => b.salesPaise - a.salesPaise).slice(0, 20),
  };
}
