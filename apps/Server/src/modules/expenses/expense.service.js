import { Expense } from './expense.model.js';

export async function listExpenses(businessId, { category } = {}) {
  const filter = { businessId };
  if (category) filter.category = category;
  const rows = await Expense.find(filter).sort({ expenseDate: -1 }).limit(100);
  return rows.map((e) => e.toJSON());
}

export async function createExpense(businessId, userId, data) {
  const expense = await Expense.create({
    ...data,
    businessId,
    createdBy: userId,
  });
  return expense.toJSON();
}
