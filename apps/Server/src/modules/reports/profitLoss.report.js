import { Invoice } from '../billing/invoice.model.js';
import { InvoiceItem } from '../billing/invoiceItem.model.js';
import { Variant } from '../products/variant.model.js';
import { Expense } from '../expenses/expense.model.js';

export async function getProfitReport(businessId, { branchId, from, to } = {}) {
  const invFilter = { businessId, status: { $nin: ['cancelled', 'held'] } };
  const expFilter = { businessId };
  if (branchId) {
    invFilter.branchId = branchId;
    expFilter.branchId = branchId;
  }
  if (from || to) {
    invFilter.issuedAt = {};
    expFilter.expenseDate = {};
    if (from) {
      invFilter.issuedAt.$gte = new Date(from);
      expFilter.expenseDate.$gte = new Date(from);
    }
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      invFilter.issuedAt.$lte = end;
      expFilter.expenseDate.$lte = end;
    }
  }

  const [invoices, expenses] = await Promise.all([
    Invoice.find(invFilter).select('_id taxablePaise grandTotalPaise'),
    Expense.find(expFilter).select('amountPaise'),
  ]);

  const invoiceIds = invoices.map((i) => i._id);
  const items = await InvoiceItem.find({ businessId, invoiceId: { $in: invoiceIds } }).select(
    'variantId qty'
  );
  const variantIds = [...new Set(items.map((it) => it.variantId?.toString()).filter(Boolean))];
  const variants = await Variant.find({ businessId, _id: { $in: variantIds } }).select(
    'costPricePaise'
  );
  const costMap = new Map(variants.map((v) => [v._id.toString(), v.costPricePaise || 0]));

  const revenuePaise = invoices.reduce((sum, i) => sum + (i.taxablePaise || 0), 0);
  const grossSalesPaise = invoices.reduce((sum, i) => sum + (i.grandTotalPaise || 0), 0);
  const cogsPaise = items.reduce(
    (sum, it) => sum + (it.qty || 0) * (costMap.get(it.variantId?.toString()) || 0),
    0
  );
  const expensesPaise = expenses.reduce((sum, e) => sum + (e.amountPaise || 0), 0);
  const grossProfitPaise = revenuePaise - cogsPaise;
  const netProfitPaise = grossProfitPaise - expensesPaise;

  return {
    billCount: invoices.length,
    grossSalesPaise,
    revenuePaise,
    cogsPaise,
    grossProfitPaise,
    expensesPaise,
    netProfitPaise,
  };
}
