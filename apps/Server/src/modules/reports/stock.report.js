import { Inventory } from '../inventory/inventory.model.js';

export async function getStockValueReport(businessId, { branchId } = {}) {
  const filter = { businessId };
  if (branchId) filter.branchId = branchId;

  const rows = await Inventory.find(filter)
    .populate('productId', 'name hsnCode')
    .populate('variantId', 'sku size color costPricePaise sellingPricePaise mrpPaise');

  let totalUnits = 0;
  let totalCostValuePaise = 0;
  let totalRetailValuePaise = 0;

  const items = rows.map((row) => {
    const qty = Math.max(0, row.quantity || 0);
    const costPaise = row.variantId?.costPricePaise || 0;
    const sellPaise = row.variantId?.sellingPricePaise || 0;
    const costValuePaise = qty * costPaise;
    const retailValuePaise = qty * sellPaise;

    totalUnits += qty;
    totalCostValuePaise += costValuePaise;
    totalRetailValuePaise += retailValuePaise;

    return {
      id: row._id.toString(),
      productName: row.productId?.name || 'Product',
      sku: row.variantId?.sku || '—',
      size: row.variantId?.size || '',
      color: row.variantId?.color || '',
      quantity: row.quantity,
      costValuePaise,
      retailValuePaise,
    };
  });

  return {
    totalUnits,
    totalCostValuePaise,
    totalRetailValuePaise,
    items,
  };
}
