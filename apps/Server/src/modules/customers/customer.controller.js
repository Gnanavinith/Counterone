import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as customerService from './customer.service.js';

export const list = asyncHandler(async (req, res) => {
  const { customers, meta } = await customerService.listCustomers(req.tenant.businessId, req.query);
  return sendSuccess(res, { statusCode: 200, message: 'Customers fetched', data: { customers }, meta });
});

export const create = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Customer created', data: { customer } });
});

export const getById = asyncHandler(async (req, res) => {
  const result = await customerService.getCustomerById(req.tenant.businessId, req.params.id);
  return sendSuccess(res, { statusCode: 200, message: 'Customer fetched', data: result });
});

export const update = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomer(
    req.tenant.businessId,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Customer updated', data: { customer } });
});

export const payDue = asyncHandler(async (req, res) => {
  const customer = await customerService.recordCustomerDuePayment(
    req.tenant.businessId,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Customer payment recorded', data: { customer } });
});
