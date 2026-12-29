import { Customer } from './customer.model.js';
import { Invoice } from '../billing/invoice.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function listCustomers(businessId, { search, type, page = 1, limit = 30 } = {}) {
  const filter = { businessId, isActive: true };
  if (type) filter.type = type;
  if (search) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { phone: { $regex: search.trim(), $options: 'i' } },
      { gstin: { $regex: search.trim(), $options: 'i' } },
    ];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Customer.countDocuments(filter),
  ]);
  return {
    customers: customers.map((c) => c.toJSON()),
    meta: { total, page: Number(page), limit: Number(limit) },
  };
}

export async function createCustomer(businessId, data) {
  const payload = {
    ...data,
    businessId,
    priceLevel: data.priceLevel || data.type || 'retail',
  };
  const customer = await Customer.create(payload);
  return customer.toJSON();
}

export async function getCustomerById(businessId, customerId) {
  const customer = await Customer.findOne({ _id: customerId, businessId });
  if (!customer) throw new ApiError(404, 'Customer not found');
  const invoices = await Invoice.find({ businessId, customerId: customer._id })
    .sort({ issuedAt: -1 })
    .limit(50);
  return {
    customer: customer.toJSON(),
    invoices: invoices.map((i) => i.toJSON()),
  };
}

export async function updateCustomer(businessId, customerId, updates) {
  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, businessId },
    updates,
    { new: true, runValidators: true }
  );
  if (!customer) throw new ApiError(404, 'Customer not found');
  return customer.toJSON();
}

export async function recordCustomerDuePayment(
  businessId,
  customerId,
  { amountPaise, notes }
) {
  const customer = await Customer.findOne({ _id: customerId, businessId });
  if (!customer) throw new ApiError(404, 'Customer not found');
  const nextOutstanding = Math.max(0, (customer.outstandingPaise || 0) - amountPaise);
  customer.outstandingPaise = nextOutstanding;
  if (notes) {
    customer.notes = [customer.notes, `Due paid: ₹${(amountPaise / 100).toFixed(2)} (${notes})`]
      .filter(Boolean)
      .join(' | ');
  }
  await customer.save();
  return customer.toJSON();
}
