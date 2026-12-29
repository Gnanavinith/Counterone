import { Product } from './product.model.js';
import { Variant } from './variant.model.js';
import { Category } from './category.model.js';
import { Brand } from './brand.model.js';
import { Inventory } from '../inventory/inventory.model.js';
import { StockMovement } from '../inventory/stockMovement.model.js';
import { Branch } from '../branches/branch.model.js';
import { logAudit } from '../audit/audit.service.js';
import { ApiError } from '../../utils/ApiError.js';

function sanitizeVariantForRole(variant, role) {
  if (role === 'cashier') {
    const copy = { ...variant };
    delete copy.costPricePaise;
    return copy;
  }
  return variant;
}

async function buildStockMap(businessId, variantIds, branchFilter) {
  const filter = { businessId, variantId: { $in: variantIds } };
  if (branchFilter) filter.branchId = branchFilter;
  const rows = await Inventory.find(filter).select('variantId quantity');
  const map = new Map();
  for (const row of rows) {
    const key = row.variantId.toString();
    map.set(key, (map.get(key) || 0) + row.quantity);
  }
  return map;
}

function mergeUniqueCaseInsensitive(existing = [], additions = []) {
  const seen = new Set();
  const out = [];
  for (const val of [...existing, ...additions]) {
    const clean = String(val || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

async function rememberCategoryDefaults(businessId, categoryId, { hsnCode, customSizesToSave } = {}) {
  if (!categoryId) return;
  const cat = await Category.findOne({ _id: categoryId, businessId });
  if (!cat) return;
  let dirty = false;
  if (hsnCode && String(hsnCode).trim() && cat.defaultHsnCode !== String(hsnCode).trim()) {
    cat.defaultHsnCode = String(hsnCode).trim();
    dirty = true;
  }
  if (Array.isArray(customSizesToSave) && customSizesToSave.length) {
    const merged = mergeUniqueCaseInsensitive(cat.customSizes || [], customSizesToSave);
    if (merged.length !== (cat.customSizes || []).length) {
      cat.customSizes = merged;
      dirty = true;
    }
  }
  if (dirty) await cat.save();
}

export async function listCategories(businessId) {
  const rows = await Category.find({ businessId, isActive: true }).sort({ name: 1 });
  return rows.map((r) => r.toJSON());
}

export async function createCategory(businessId, { name, parentId, defaultHsnCode, customSizes }) {
  const existing = await Category.findOne({ businessId, name: name.trim() });
  if (existing) throw new ApiError(409, `Category ${name} already exists`);
  const cat = await Category.create({
    businessId,
    name: name.trim(),
    parentId: parentId || null,
    defaultHsnCode: String(defaultHsnCode || '').trim(),
    customSizes: mergeUniqueCaseInsensitive([], customSizes || []),
  });
  return cat.toJSON();
}

export async function updateCategory(businessId, categoryId, updates) {
  const cat = await Category.findOne({ _id: categoryId, businessId });
  if (!cat) throw new ApiError(404, 'Category not found');
  if (updates.name !== undefined) cat.name = String(updates.name).trim();
  if (updates.defaultHsnCode !== undefined) cat.defaultHsnCode = String(updates.defaultHsnCode).trim();
  if (Array.isArray(updates.customSizes)) {
    cat.customSizes = mergeUniqueCaseInsensitive([], updates.customSizes);
  }
  await cat.save();
  return cat.toJSON();
}

export async function listBrands(businessId) {
  const rows = await Brand.find({ businessId, isActive: true }).sort({ name: 1 });
  return rows.map((r) => r.toJSON());
}

export async function createBrand(businessId, { name }) {
  const existing = await Brand.findOne({ businessId, name: name.trim() });
  if (existing) throw new ApiError(409, `Brand ${name} already exists`);
  const brand = await Brand.create({ businessId, name: name.trim() });
  return brand.toJSON();
}

export async function listProducts(
  businessId,
  { search, branchFilter, categoryId, brandId, role, page = 1, limit = 25 } = {}
) {
  const filter = { businessId, isActive: true };
  if (categoryId) filter.categoryId = categoryId;
  if (brandId) filter.brandId = brandId;
  if (search) {
    const regex = { $regex: search.trim(), $options: 'i' };
    const matchedVariants = await Variant.find({
      businessId,
      isActive: true,
      $or: [{ sku: regex }, { barcode: regex }],
    }).select('productId');
    const matchedProductIds = matchedVariants.map((v) => v.productId);
    filter.$or = [{ name: regex }, { hsnCode: regex }, { _id: { $in: matchedProductIds } }];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'name')
      .populate('brandId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  const productIds = products.map((p) => p._id);
  const variants = await Variant.find({
    businessId,
    productId: { $in: productIds },
    isActive: true,
  });
  const stockMap = await buildStockMap(
    businessId,
    variants.map((v) => v._id),
    branchFilter
  );

  const variantsByProduct = new Map();
  for (const v of variants) {
    const pid = v.productId.toString();
    const list = variantsByProduct.get(pid) || [];
    const json = sanitizeVariantForRole(v.toJSON(), role);
    json.stockQty = stockMap.get(v._id.toString()) || 0;
    list.push(json);
    variantsByProduct.set(pid, list);
  }

  return {
    products: products.map((p) => {
      const json = p.toJSON();
      json.variants = variantsByProduct.get(p._id.toString()) || [];
      json.totalStock = json.variants.reduce((sum, v) => sum + (v.stockQty || 0), 0);
      return json;
    }),
    meta: { total, page: Number(page), limit: Number(limit) },
  };
}

export async function lookupVariants(businessId, { q = '', branchFilter, role } = {}) {
  const query = q.trim();
  const variantFilter = { businessId, isActive: true };

  if (query) {
    const regex = { $regex: query, $options: 'i' };
    const matchedProducts = await Product.find({
      businessId,
      isActive: true,
      $or: [{ name: regex }, { hsnCode: regex }],
    })
      .select('_id')
      .limit(40);
    const productIds = matchedProducts.map((p) => p._id);
    variantFilter.$or = [
      { barcode: query },
      { sku: query.toUpperCase() },
      { sku: regex },
      { barcode: regex },
      { color: regex },
      { productId: { $in: productIds } },
    ];
  }

  const variants = await Variant.find(variantFilter)
    .populate('productId', 'name hsnCode gstRatePercent unit categoryId productType customAttributes')
    .limit(40);

  const stockMap = await buildStockMap(
    businessId,
    variants.map((v) => v._id),
    branchFilter
  );

  const items = variants
    .filter((v) => v.productId)
    .map((v) => {
      const row = {
        variantId: v._id.toString(),
        productId: v.productId._id.toString(),
        productName: v.productId.name,
        categoryId: v.productId.categoryId?.toString() || '',
        productType: v.productId.productType || 'size_color',
        customAttributes: v.productId.customAttributes || [],
        hsnCode: v.productId.hsnCode || '',
        gstRatePercent: v.productId.gstRatePercent ?? 5,
        unit: v.unit || v.productId.unit || 'pcs',
        sku: v.sku,
        barcode: v.barcode || '',
        size: v.size || '',
        color: v.color || '',
        attributes: v.attributes || {},
        mrpPaise: v.mrpPaise,
        sellingPricePaise: v.sellingPricePaise,
        wholesalePricePaise: v.wholesalePricePaise || v.sellingPricePaise,
        minWholesaleQty: v.minWholesaleQty || 1,
        stockQty: stockMap.get(v._id.toString()) || 0,
      };
      if (role !== 'cashier') {
        row.costPricePaise = v.costPricePaise || 0;
      }
      return row;
    });

  if (query) {
    const upper = query.toUpperCase();
    items.sort((a, b) => {
      const aExact = a.barcode === query || a.sku === upper ? 0 : 1;
      const bExact = b.barcode === query || b.sku === upper ? 0 : 1;
      return aExact - bExact;
    });
  }

  return items;
}

export async function createProductWithVariants(businessId, userId, payload) {
  const skus = payload.variants.map((v) => v.sku.toUpperCase());
  const existingSku = await Variant.findOne({ businessId, sku: { $in: skus } });
  if (existingSku) {
    throw new ApiError(409, `Duplicate SKU: ${existingSku.sku}`);
  }

  const product = await Product.create({
    businessId,
    name: payload.name,
    description: payload.description,
    productType: payload.productType || 'size_color',
    customAttributes: payload.customAttributes || [],
    categoryId: payload.categoryId || undefined,
    brandId: payload.brandId || undefined,
    hsnCode: payload.hsnCode || '',
    gstRatePercent: payload.gstRatePercent ?? 5,
    unit: payload.unit || 'pcs',
    fabric: payload.fabric,
    style: payload.style,
    season: payload.season,
  });

  await rememberCategoryDefaults(businessId, payload.categoryId, {
    hsnCode: payload.hsnCode,
    customSizesToSave: payload.customSizesToSave,
  });

  const variants = await Variant.insertMany(
    payload.variants.map((v) => {
      const doc = {
        businessId,
        productId: product._id,
        sku: v.sku.toUpperCase(),
        size: v.size || '',
        color: v.color || '',
        attributes: v.attributes || {},
        unit: v.unit || payload.unit || 'pcs',
        mrpPaise: v.mrpPaise,
        sellingPricePaise: v.sellingPricePaise,
        wholesalePricePaise: v.wholesalePricePaise ?? 0,
        minWholesaleQty: v.minWholesaleQty ?? 1,
        costPricePaise: v.costPricePaise ?? 0,
      };
      const cleanBarcode = String(v.barcode || '').trim();
      if (cleanBarcode) doc.barcode = cleanBarcode;
      return doc;
    })
  );

  let targetBranchId = payload.branchId;
  if (!targetBranchId) {
    const mainBranch = await Branch.findOne({ businessId, isActive: true }).sort({ isMain: -1 });
    targetBranchId = mainBranch?._id?.toString();
  }

  if (targetBranchId) {
    for (let idx = 0; idx < variants.length; idx += 1) {
      const initialStock = Number(payload.variants[idx]?.initialStock || 0);
      const variantDoc = variants[idx];
      await Inventory.create({
        businessId,
        branchId: targetBranchId,
        productId: product._id,
        variantId: variantDoc._id,
        quantity: initialStock,
      });
      if (initialStock > 0) {
        await StockMovement.create({
          businessId,
          branchId: targetBranchId,
          variantId: variantDoc._id,
          type: 'adjustment',
          quantityDelta: initialStock,
          balanceAfter: initialStock,
          notes: 'Initial opening stock',
          createdBy: userId,
        });
      }
    }
  }

  return {
    product: product.toJSON(),
    variants: variants.map((v) => v.toJSON()),
  };
}

export async function updateProductWithVariants(businessId, userId, productId, payload) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, businessId },
    {
      $set: {
        name: payload.name,
        description: payload.description,
        productType: payload.productType || 'size_color',
        customAttributes: payload.customAttributes || [],
        categoryId: payload.categoryId || undefined,
        brandId: payload.brandId || undefined,
        hsnCode: payload.hsnCode || '',
        gstRatePercent: payload.gstRatePercent ?? 5,
        unit: payload.unit || 'pcs',
        fabric: payload.fabric,
        style: payload.style,
        season: payload.season,
      },
    },
    { new: true, runValidators: true }
  );
  if (!product) throw new ApiError(404, 'Product not found');

  await rememberCategoryDefaults(businessId, payload.categoryId, {
    hsnCode: payload.hsnCode,
    customSizesToSave: payload.customSizesToSave,
  });

  if (Array.isArray(payload.variants) && payload.variants.length) {
    for (const v of payload.variants) {
      if (v.id) {
        const prev = await Variant.findOne({ _id: v.id, businessId, productId: product._id });
        const cleanBarcode = String(v.barcode || '').trim();
        const updateOp = {
          $set: {
            sku: v.sku.toUpperCase(),
            size: v.size || '',
            color: v.color || '',
            attributes: v.attributes || {},
            unit: v.unit || payload.unit || 'pcs',
            mrpPaise: v.mrpPaise,
            sellingPricePaise: v.sellingPricePaise,
            wholesalePricePaise: v.wholesalePricePaise ?? 0,
            minWholesaleQty: v.minWholesaleQty ?? 1,
            costPricePaise: v.costPricePaise ?? 0,
          },
        };
        if (cleanBarcode) updateOp.$set.barcode = cleanBarcode;
        else updateOp.$unset = { barcode: 1 };

        await Variant.findOneAndUpdate(
          { _id: v.id, businessId, productId: product._id },
          updateOp,
          { runValidators: true }
        );
        if (
          prev &&
          (prev.sellingPricePaise !== v.sellingPricePaise ||
            prev.wholesalePricePaise !== (v.wholesalePricePaise ?? 0) ||
            prev.mrpPaise !== v.mrpPaise)
        ) {
          await logAudit({
            businessId,
            userId,
            action: 'price_change',
            entity: 'Variant',
            entityId: v.id,
            details: {
              sku: v.sku.toUpperCase(),
              prevSellingPaise: prev.sellingPricePaise,
              nextSellingPaise: v.sellingPricePaise,
              prevWholesalePaise: prev.wholesalePricePaise,
              nextWholesalePaise: v.wholesalePricePaise ?? 0,
            },
          });
        }
      } else {
        const cleanBarcode = String(v.barcode || '').trim();
        const createDoc = {
          businessId,
          productId: product._id,
          sku: v.sku.toUpperCase(),
          size: v.size || '',
          color: v.color || '',
          attributes: v.attributes || {},
          unit: v.unit || payload.unit || 'pcs',
          mrpPaise: v.mrpPaise,
          sellingPricePaise: v.sellingPricePaise,
          wholesalePricePaise: v.wholesalePricePaise ?? 0,
          minWholesaleQty: v.minWholesaleQty ?? 1,
          costPricePaise: v.costPricePaise ?? 0,
        };
        if (cleanBarcode) createDoc.barcode = cleanBarcode;
        await Variant.create(createDoc);
      }
    }
  }

  return getProductById(businessId, productId);
}

export async function getProductById(businessId, productId, { branchFilter, role } = {}) {
  const product = await Product.findOne({ _id: productId, businessId })
    .populate('categoryId', 'name')
    .populate('brandId', 'name');
  if (!product) throw new ApiError(404, 'Product not found');
  const variants = await Variant.find({ businessId, productId: product._id, isActive: true });
  const stockMap = await buildStockMap(
    businessId,
    variants.map((v) => v._id),
    branchFilter
  );

  return {
    product: product.toJSON(),
    variants: variants.map((v) => {
      const json = sanitizeVariantForRole(v.toJSON(), role);
      json.stockQty = stockMap.get(v._id.toString()) || 0;
      return json;
    }),
  };
}

export async function deleteProduct(businessId, productId) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, businessId },
    { isActive: false },
    { new: true }
  );
  if (!product) throw new ApiError(404, 'Product not found');
  return { deleted: true, id: productId };
}
