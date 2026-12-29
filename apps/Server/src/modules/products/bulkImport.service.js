import { Category } from './category.model.js';
import { Brand } from './brand.model.js';
import { Variant } from './variant.model.js';
import { createProductWithVariants } from './product.service.js';

function toPaiseNum(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function normalizeProductType(val) {
  const v = String(val || 'size_color').trim().toLowerCase();
  if (v === 'single' || v === 'single item') return 'single';
  if (v === 'custom' || v === 'custom attributes') return 'custom';
  if (v === 'size_color' || v === 'size & colour' || v === 'size & color') return 'size_color';
  return null;
}

export async function previewProductImport(businessId, rows = []) {
  const [existingSkusDocs, existingBarcodeDocs] = await Promise.all([
    Variant.find({ businessId }).select('sku'),
    Variant.find({ businessId, barcode: { $exists: true, $ne: '' } }).select('barcode'),
  ]);
  const dbSkus = new Set(existingSkusDocs.map((d) => String(d.sku || '').toUpperCase()));
  const dbBarcodes = new Set(existingBarcodeDocs.map((d) => String(d.barcode || '').trim()));

  const fileSkus = new Set();
  const fileBarcodes = new Set();

  const evaluated = rows.map((raw, idx) => {
    const rowNumber = raw.rowNumber || idx + 2;
    const errors = [];

    const productName = String(raw.productName || '').trim();
    const productType = normalizeProductType(raw.productType);
    const sku = String(raw.sku || '').trim().toUpperCase();
    const barcode = String(raw.barcode || '').trim();
    const size = String(raw.size || '').trim();
    const color = String(raw.color || '').trim();
    const attr1Name = String(raw.attr1Name || '').trim();
    const attr1Value = String(raw.attr1Value || '').trim();
    const attr2Name = String(raw.attr2Name || '').trim();
    const attr2Value = String(raw.attr2Value || '').trim();
    const categoryName = String(raw.categoryName || '').trim();
    const brandName = String(raw.brandName || '').trim();
    const hsnCode = String(raw.hsnCode || '').trim();
    const unit = String(raw.unit || 'pcs').trim() || 'pcs';
    const gstRatePercent = raw.gstRatePercent === '' || raw.gstRatePercent == null ? 5 : Number(raw.gstRatePercent);

    const mrpPaise = toPaiseNum(raw.mrpRupees === '' || raw.mrpRupees == null ? raw.sellingRupees : raw.mrpRupees);
    const sellingPaise = toPaiseNum(raw.sellingRupees);
    const wholesalePaise = toPaiseNum(
      raw.wholesaleRupees === '' || raw.wholesaleRupees == null ? raw.sellingRupees : raw.wholesaleRupees
    );
    const costPaise = toPaiseNum(raw.costRupees === '' || raw.costRupees == null ? 0 : raw.costRupees);
    const minWholesaleQty = Math.max(1, Math.round(Number(raw.minWholesaleQty || 1)));
    const initialStock = Math.max(0, Math.round(Number(raw.initialStock || 0)));

    if (!productName) errors.push('Product Name is required');
    if (!productType) errors.push('Invalid Product Type (use single, size_color, or custom)');
    if (!sku) errors.push('SKU is required');
    if (sku && dbSkus.has(sku)) errors.push(`SKU ${sku} already exists`);
    if (sku && fileSkus.has(sku)) errors.push(`Duplicate SKU ${sku} in file`);
    if (barcode && dbBarcodes.has(barcode)) errors.push(`Barcode ${barcode} already exists`);
    if (barcode && fileBarcodes.has(barcode)) errors.push(`Duplicate barcode ${barcode} in file`);
    if (sellingPaise === null) errors.push('Valid Retail Price is required');
    if (mrpPaise === null) errors.push('Valid MRP is required');
    if (wholesalePaise === null) errors.push('Invalid Wholesale Price');
    if (costPaise === null) errors.push('Invalid Cost Price');
    if (!Number.isFinite(gstRatePercent) || gstRatePercent < 0 || gstRatePercent > 28) {
      errors.push('GST % must be between 0 and 28');
    }
    if (productType === 'size_color' && !size && !color) {
      errors.push('Provide at least Size or Colour for Size & Colour product');
    }
    if (productType === 'custom' && !attr1Name && !attr2Name) {
      errors.push('Provide at least one custom attribute name and value');
    }

    if (sku) fileSkus.add(sku);
    if (barcode) fileBarcodes.add(barcode);

    const attributes = {};
    const customAttributes = [];
    if (attr1Name) {
      customAttributes.push(attr1Name);
      attributes[attr1Name] = attr1Value;
    }
    if (attr2Name) {
      customAttributes.push(attr2Name);
      attributes[attr2Name] = attr2Value;
    }

    return {
      rowNumber,
      valid: errors.length === 0,
      errors,
      normalized: {
        productName,
        productType: productType || 'size_color',
        categoryName,
        brandName,
        hsnCode,
        unit,
        gstRatePercent: Number.isFinite(gstRatePercent) ? gstRatePercent : 5,
        customAttributes,
        variant: {
          sku,
          barcode,
          size: productType === 'single' ? '' : size,
          color: productType === 'single' ? '' : color,
          attributes,
          unit,
          mrpPaise: mrpPaise ?? 0,
          sellingPricePaise: sellingPaise ?? 0,
          wholesalePricePaise: wholesalePaise ?? 0,
          minWholesaleQty,
          costPricePaise: costPaise ?? 0,
          initialStock,
        },
      },
    };
  });

  const validCount = evaluated.filter((r) => r.valid).length;
  return {
    rows: evaluated,
    validCount,
    errorCount: evaluated.length - validCount,
  };
}

export async function executeProductImport(businessId, userId, { branchId, rows = [] } = {}) {
  const preview = await previewProductImport(businessId, rows);
  const validRows = preview.rows.filter((r) => r.valid);

  const grouped = new Map();
  for (const item of validRows) {
    const n = item.normalized;
    const key = n.productName.toLowerCase();
    if (!grouped.has(key)) {
      grouped.set(key, {
        name: n.productName,
        productType: n.productType,
        categoryName: n.categoryName,
        brandName: n.brandName,
        hsnCode: n.hsnCode,
        unit: n.unit,
        gstRatePercent: n.gstRatePercent,
        customAttributes: n.customAttributes,
        variants: [],
      });
    }
    const g = grouped.get(key);
    g.variants.push(n.variant);
  }

  let createdProductsCount = 0;
  let createdVariantsCount = 0;
  const runtimeErrors = [];

  for (const group of grouped.values()) {
    try {
      let categoryId;
      if (group.categoryName) {
        let cat = await Category.findOne({
          businessId,
          name: { $regex: `^${group.categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
        });
        if (!cat) {
          cat = await Category.create({ businessId, name: group.categoryName });
        }
        categoryId = cat._id.toString();
      }

      let brandId;
      if (group.brandName) {
        let brand = await Brand.findOne({
          businessId,
          name: { $regex: `^${group.brandName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
        });
        if (!brand) {
          brand = await Brand.create({ businessId, name: group.brandName });
        }
        brandId = brand._id.toString();
      }

      const customSizesToSave = group.variants.map((v) => v.size).filter(Boolean);
      const res = await createProductWithVariants(businessId, userId, {
        name: group.name,
        productType: group.productType,
        customAttributes: group.customAttributes,
        customSizesToSave,
        categoryId,
        brandId,
        branchId: branchId || undefined,
        hsnCode: group.hsnCode,
        gstRatePercent: group.gstRatePercent,
        unit: group.unit,
        variants: group.variants,
      });

      createdProductsCount += 1;
      createdVariantsCount += res.variants.length;
    } catch (err) {
      runtimeErrors.push({ productName: group.name, message: err.message });
    }
  }

  return {
    createdProductsCount,
    createdVariantsCount,
    skippedInvalidRows: preview.errorCount,
    runtimeErrors,
  };
}
