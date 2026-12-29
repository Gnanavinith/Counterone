import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as expenseService from './expense.service.js';

export const list = asyncHandler(async (req, res) => {
  const expenses = await expenseService.listExpenses(req.tenant.businessId, req.query);
  return sendSuccess(res, { statusCode: 200, message: 'Expenses fetched', data: { expenses } });
});

export const create = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 201, message: 'Expense recorded', data: { expense } });
});
