import { calculateInvoiceTotals, PAYMENT_METHOD_VALUES } from '@garment-suite/shared';
import { loadSeedJson } from './seed.helpers.js';

export function loadAllSeedData() {
  return {
    businesses: loadSeedJson('businesses.json'),
    branches: loadSeedJson('branches.json'),
    users: loadSeedJson('users.json'),
    categories: loadSeedJson('categories.json'),
    brands: loadSeedJson('brands.json'),
    products: loadSeedJson('products.json'),
    variants: loadSeedJson('variants.json'),
    customers: loadSeedJson('customers.json'),
    suppliers: loadSeedJson('suppliers.json'),
    purchases: loadSeedJson('purchases.json'),
    offers: loadSeedJson('offers.json'),
    invoices: loadSeedJson('invoices.json'),
    payments: loadSeedJson('payments.json'),
    returns: loadSeedJson('returns.json'),
    expenses: loadSeedJson('expenses.json'),
    notifications: loadSeedJson('notifications.json'),
    settings: loadSeedJson('settings.json'),
  };
}

export function validateSeedDataset(data = loadAllSeedData()) {
  const errors = [];
  const allSeedKeys = new Set();

  for (const [collection, rows] of Object.entries(data)) {
    if (!Array.isArray(rows)) {
      errors.push(`${collection} must be an array`);
      continue;
    }
    for (const row of rows) {
      if (!row.seedKey) {
        errors.push(`${collection}: missing seedKey`);
      } else if (allSeedKeys.has(row.seedKey)) {
        errors.push(`Duplicate seedKey: ${row.seedKey}`);
      } else {
        allSeedKeys.add(row.seedKey);
      }
    }
  }

  // Unique SKU & Barcode check
  const skus = new Set();
  const barcodes = new Set();
  for (const v of data.variants) {
    if (skus.has(v.sku)) errors.push(`Duplicate SKU: ${v.sku}`);
    skus.add(v.sku);
    if (v.barcode) {
      if (barcodes.has(v.barcode)) errors.push(`Duplicate barcode: ${v.barcode}`);
      barcodes.add(v.barcode);
    }
    if (v.mrpPaise < 0 || v.sellingPricePaise < 0 || v.costPricePaise < 0) {
      errors.push(`Negative price on variant ${v.seedKey}`);
    }
  }

  // Invoice & Payment reconciliation
  const invoiceTotalsMap = new Map();
  for (const inv of data.invoices) {
    if (!allSeedKeys.has(inv.businessSeedKey)) errors.push(`Missing business ${inv.businessSeedKey}`);
    if (!allSeedKeys.has(inv.branchSeedKey)) errors.push(`Missing branch ${inv.branchSeedKey}`);
    if (inv.customerSeedKey && !allSeedKeys.has(inv.customerSeedKey)) {
      errors.push(`Missing customer ${inv.customerSeedKey}`);
    }
    const totals = calculateInvoiceTotals({
      items: inv.items,
      billDiscountPaise: inv.billDiscountPaise ?? 0,
      isInterState: inv.isInterState ?? false,
      isTaxInclusive: inv.isTaxInclusive ?? true,
    });
    invoiceTotalsMap.set(inv.seedKey, totals.grandTotalPaise);
  }

  const paidByInvoice = new Map();
  for (const pay of data.payments) {
    if (!PAYMENT_METHOD_VALUES.includes(pay.method)) {
      errors.push(`Invalid payment method ${pay.method} on ${pay.seedKey}`);
    }
    if (!invoiceTotalsMap.has(pay.invoiceSeedKey)) {
      errors.push(`Payment ${pay.seedKey} references missing invoice ${pay.invoiceSeedKey}`);
    } else {
      const next = (paidByInvoice.get(pay.invoiceSeedKey) || 0) + pay.amountPaise;
      if (next > invoiceTotalsMap.get(pay.invoiceSeedKey)) {
        errors.push(`Payment over-allocation on invoice ${pay.invoiceSeedKey}`);
      }
      paidByInvoice.set(pay.invoiceSeedKey, next);
    }
  }

  // Stock reconciliation check: Purchases + Returns - Sales >= 0
  const stockByVariant = new Map();
  for (const pur of data.purchases) {
    for (const item of pur.items) {
      stockByVariant.set(
        item.variantSeedKey,
        (stockByVariant.get(item.variantSeedKey) || 0) + item.qty
      );
    }
  }
  for (const inv of data.invoices) {
    for (const item of inv.items) {
      stockByVariant.set(
        item.variantSeedKey,
        (stockByVariant.get(item.variantSeedKey) || 0) - item.qty
      );
    }
  }
  for (const ret of data.returns) {
    for (const item of ret.items) {
      stockByVariant.set(
        item.variantSeedKey,
        (stockByVariant.get(item.variantSeedKey) || 0) + item.qty
      );
    }
  }
  for (const [variantKey, qty] of stockByVariant.entries()) {
    if (qty < 0) {
      errors.push(`Negative closing stock for ${variantKey}: ${qty}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])),
  };
}
