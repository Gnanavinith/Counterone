import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as employeeService from './employee.service.js';

export const list = asyncHandler(async (req, res) => {
  const employees = await employeeService.listEmployees(
    req.tenant.businessId,
    req.user,
    req.query
  );
  return sendSuccess(res, { statusCode: 200, message: 'Employees fetched', data: { employees } });
});

export const getById = asyncHandler(async (req, res) => {
  const result = await employeeService.getEmployeeById(
    req.tenant.businessId,
    req.user,
    req.params.id
  );
  return sendSuccess(res, { statusCode: 200, message: 'Employee fetched', data: result });
});

export const create = asyncHandler(async (req, res) => {
  const employee = await employeeService.createEmployee(
    req.tenant.businessId,
    req.user,
    req.body
  );
  return sendSuccess(res, { statusCode: 201, message: 'Employee created', data: { employee } });
});

export const update = asyncHandler(async (req, res) => {
  const employee = await employeeService.updateEmployee(
    req.tenant.businessId,
    req.user,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Employee updated', data: { employee } });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await employeeService.resetEmployeePassword(
    req.tenant.businessId,
    req.user,
    req.params.id,
    req.body.newPassword
  );
  return sendSuccess(res, { statusCode: 200, message: 'Password reset', data: result });
});
