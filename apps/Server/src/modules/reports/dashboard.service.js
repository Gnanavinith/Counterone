import { Invoice } from '../billing/invoice.model.js';
import { Payment } from '../payments/payment.model.js';
import { Inventory } from '../inventory/inventory.model.js';

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function getDashboardSummary(businessId, { branchId } = {}) {
  const invFilter = { businessId, status: { $nin: ['cancelled', 'held'] } };
  const stockFilter = { businessId };
  if (branchId) {
    invFilter.branchId = branchId;
    stockFilter.branchId = branchId;
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(startOfDay);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const branchInvoiceIds = branchId
    ? await Invoice.find({ ...invFilter, issuedAt: { $gte: startOfDay } }).distinct('_id')
    : null;

  const paymentFilter = {
    businessId,
    status: 'completed',
    paidAt: { $gte: startOfDay },
  };
  if (branchInvoiceIds) {
    paymentFilter.invoiceId = { $in: branchInvoiceIds };
  }

  const [
    todayInvoices,
    sevenDayInvoices,
    totalInvoices,
    allStockRows,
    lowStockDocs,
    recentInvoices,
    todayPayments,
  ] = await Promise.all([
    Invoice.find({ ...invFilter, issuedAt: { $gte: startOfDay } }).select('grandTotalPaise'),
    Invoice.find({ ...invFilter, issuedAt: { $gte: sevenDaysAgo } }).select(
      'issuedAt grandTotalPaise'
    ),
    Invoice.countDocuments(invFilter),
    Inventory.find(stockFilter).select('quantity reorderLevel'),
    Inventory.find({ ...stockFilter, $expr: { $lte: ['$quantity', '$reorderLevel'] } })
      .sort({ quantity: 1 })
      .limit(8)
      .populate('productId', 'name')
      .populate('variantId', 'sku size color'),
    Invoice.find(invFilter).sort({ issuedAt: -1 }).limit(8).populate('customerId', 'name phone'),
    Payment.find(paymentFilter).select('method amountPaise'),
  ]);

  const todayRevenuePaise = todayInvoices.reduce((sum, i) => sum + i.grandTotalPaise, 0);

  // Build real 7-day daily sales trend (no dummy data)
  const dayBuckets = new Map();
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(sevenDaysAgo);
    dt.setDate(sevenDaysAgo.getDate() + i);
    const key = toDateKey(dt);
    dayBuckets.set(key, {
      date: key,
      label: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      salesPaise: 0,
      bills: 0,
    });
  }
  for (const inv of sevenDayInvoices) {
    const key = toDateKey(new Date(inv.issuedAt));
    const bucket = dayBuckets.get(key);
    if (bucket) {
      bucket.salesPaise += inv.grandTotalPaise || 0;
      bucket.bills += 1;
    }
  }
  const dailyTrend = Array.from(dayBuckets.values());

  // Real stock health breakdown
  let healthyCount = 0;
  let lowCount = 0;
  let outOfStockCount = 0;
  for (const row of allStockRows) {
    if ((row.quantity || 0) <= 0) outOfStockCount += 1;
    else if ((row.quantity || 0) <= (row.reorderLevel ?? 5)) lowCount += 1;
    else healthyCount += 1;
  }
  const stockBreakdown = [
    { status: 'Healthy', count: healthyCount },
    { status: 'Low Stock', count: lowCount },
    { status: 'Out of Stock', count: outOfStockCount },
  ];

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
    lowStockCount: lowCount + outOfStockCount,
    dailyTrend,
    stockBreakdown,
    paymentSplit,
    lowStockItems,
    recentTransactions: recentInvoices.map((i) => i.toJSON()),
  };
}
