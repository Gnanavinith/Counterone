import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { resolveBranchFilter } from '../../middleware/tenantScope.js';
import * as productService from './product.service.js';
import * as bulkImportService from './bulkImport.service.js';

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await productService.listCategories(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Categories fetched', data: { categories } });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await productService.createCategory(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Category created', data: { category } });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await productService.updateCategory(
    req.tenant.businessId,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Category updated', data: { category } });
});

export const previewImport = asyncHandler(async (req, res) => {
  const result = await bulkImportService.previewProductImport(
    req.tenant.businessId,
    req.body.rows || []
  );
  return sendSuccess(res, { statusCode: 200, message: 'Import preview ready', data: result });
});

export const executeImport = asyncHandler(async (req, res) => {
  const result = await bulkImportService.executeProductImport(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 201, message: 'Products imported', data: result });
});

export const listBrands = asyncHandler(async (req, res) => {
  const brands = await productService.listBrands(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Brands fetched', data: { brands } });
});

export const createBrand = asyncHandler(async (req, res) => {
  const brand = await productService.createBrand(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Brand created', data: { brand } });
});

export const list = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const { products, meta } = await productService.listProducts(req.tenant.businessId, {
    ...req.query,
    branchFilter,
    role: req.user.role,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Products fetched',
    data: { products },
    meta,
  });
});

export const lookup = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const items = await productService.lookupVariants(req.tenant.businessId, {
    ...req.query,
    branchFilter,
    role: req.user.role,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Variants fetched',
    data: { items },
  });
});

export const create = asyncHandler(async (req, res) => {
  const result = await productService.createProductWithVariants(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Product created',
    data: result,
  });
});

export const update = asyncHandler(async (req, res) => {
  const result = await productService.updateProductWithVariants(
    req.tenant.businessId,
    req.user.id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Product updated',
    data: result,
  });
});

export const getById = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const result = await productService.getProductById(req.tenant.businessId, req.params.id, {
    branchFilter,
    role: req.user.role,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Product fetched',
    data: result,
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.tenant.businessId, req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Product deleted',
    data: result,
  });
});
