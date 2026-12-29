import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as supplierService from './supplier.service.js';

export const list = asyncHandler(async (req, res) => {
  const suppliers = await supplierService.listSuppliers(req.tenant.businessId, req.query);
  return sendSuccess(res, { statusCode: 200, message: 'Suppliers fetched', data: { suppliers } });
});

export const create = asyncHandler(async (req, res) => {
  const supplier = await supplierService.createSupplier(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Supplier created', data: { supplier } });
});

export const getById = asyncHandler(async (req, res) => {
  const result = await supplierService.getSupplierById(req.tenant.businessId, req.params.id);
  return sendSuccess(res, { statusCode: 200, message: 'Supplier fetched', data: result });
});

export const update = asyncHandler(async (req, res) => {
  const supplier = await supplierService.updateSupplier(
    req.tenant.businessId,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Supplier updated', data: { supplier } });
});

export const pay = asyncHandler(async (req, res) => {
  const result = await supplierService.recordSupplierPayment(
    req.tenant.businessId,
    req.user.id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Supplier payment recorded',
    data: result,
  });
});
