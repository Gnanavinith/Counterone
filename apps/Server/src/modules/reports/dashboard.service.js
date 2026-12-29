import { Invoice } from '../billing/invoice.model.js';
import { Payment } from '../payments/payment.model.js';
import { Inventory } from '../inventory/inventory.model.js';

export async function getDashboardSummary(businessId, { branchId } = {}) {
  const invFilter = { businessId, status: { $nin: ['cancelled', 'held'] } };
  const stockFilter = { businessId };
  if (branchId) {
    invFilter.branchId = branchId;
    stockFilter.branchId = branchId;
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [todayInvoices, totalInvoices, lowStockCount, lowStockDocs, recentInvoices, todayPayments] =
    await Promise.all([
      Invoice.find({ ...invFilter, issuedAt: { $gte: startOfDay } }).select('grandTotalPaise'),
      Invoice.countDocuments(invFilter),
      Inventory.countDocuments({ ...stockFilter, $expr: { $lte: ['$quantity', '$reorderLevel'] } }),
      Inventory.find({ ...stockFilter, $expr: { $lte: ['$quantity', '$reorderLevel'] } })
        .sort({ quantity: 1 })
        .limit(8)
        .populate('productId', 'name')
        .populate('variantId', 'sku size color'),
      Invoice.find(invFilter).sort({ issuedAt: -1 }).limit(8).populate('customerId', 'name phone'),
      Payment.find({ businessId, status: 'completed', paidAt: { $gte: startOfDay } }).select(
        'method amountPaise'
      ),
    ]);

  const todayRevenuePaise = todayInvoices.reduce((sum, i) => sum + i.grandTotalPaise, 0);

  const paymentSplitMap = {};
  for (const p of todayPayments) {
    paymentSplitMap[p.method] = (paymentSplitMap[p.method] || 0) + p.amountPaise;
  }
  const paymentSplit = Object.entries(paymentSplitMap).map(([method, amountPaise]) => ({
    method,
    amountPaise,
  }));

  const lowStockItems = lowStockDocs.map((row) => ({
    id: row._id.toString(),
    productName: row.productId?.name || 'Product',
    sku: row.variantId?.sku || '',
    size: row.variantId?.size || '',
    color: row.variantId?.color || '',
    quantity: row.quantity,
    reorderLevel: row.reorderLevel,
  }));

  return {
    todayRevenuePaise,
    todayOrders: todayInvoices.length,
    totalInvoices,
    lowStockCount,
    paymentSplit,
    lowStockItems,
    recentTransactions: recentInvoices.map((i) => i.toJSON()),
  };
}
