import { Branch } from '../branches/branch.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { InvoiceItem } from '../billing/invoiceItem.model.js';
import { Inventory } from '../inventory/inventory.model.js';
import { Variant } from '../products/variant.model.js';

export async function getBranchComparisonReport(businessId) {
  const branches = await Branch.find({ businessId }).sort({ isMain: -1, name: 1 });

  const results = [];
  for (const branch of branches) {
    const [invoices, stockRows] = await Promise.all([
      Invoice.find({
        businessId,
        branchId: branch._id,
        status: { $nin: ['cancelled', 'held'] },
      }).select('_id grandTotalPaise taxablePaise creditPaise paidPaise'),
      Inventory.find({ businessId, branchId: branch._id }).populate(
        'variantId',
        'costPricePaise sellingPricePaise'
      ),
    ]);

    const invoiceIds = invoices.map((i) => i._id);
    const items = await InvoiceItem.find({ businessId, invoiceId: { $in: invoiceIds } }).select(
      'variantId qty'
    );
    const variantIds = [...new Set(items.map((i) => i.variantId?.toString()).filter(Boolean))];
    const variants = await Variant.find({ businessId, _id: { $in: variantIds } }).select(
      'costPricePaise'
    );
    const costMap = new Map(variants.map((v) => [v._id.toString(), v.costPricePaise || 0]));

    const salesPaise = invoices.reduce((sum, i) => sum + (i.grandTotalPaise || 0), 0);
    const revenuePaise = invoices.reduce((sum, i) => sum + (i.taxablePaise || 0), 0);
    const duesPaise = invoices.reduce(
      (sum, i) => sum + Math.max(0, (i.grandTotalPaise || 0) - (i.paidPaise || 0)),
      0
    );
    const cogsPaise = items.reduce(
      (sum, it) => sum + (it.qty || 0) * (costMap.get(it.variantId?.toString()) || 0),
      0
    );
    const stockValuePaise = stockRows.reduce(
      (sum, r) => sum + Math.max(0, r.quantity || 0) * (r.variantId?.costPricePaise || 0),
      0
    );

    results.push({
      branchId: branch._id.toString(),
      name: branch.name,
      code: branch.code,
      type: branch.type,
      isActive: branch.isActive,
      billCount: invoices.length,
      salesPaise,
      profitPaise: revenuePaise - cogsPaise,
      stockValuePaise,
      duesPaise,
    });
  }

  return { branches: results };
}
