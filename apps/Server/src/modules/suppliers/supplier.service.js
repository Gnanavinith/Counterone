import { Supplier } from './supplier.model.js';
import { SupplierPayment } from './supplierPayment.model.js';
import { Purchase } from '../purchases/purchase.model.js';
import { PurchaseReturn } from '../purchases/purchaseReturn.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function listSuppliers(businessId, { search, status = 'all' } = {}) {
  const filter = { businessId };
  if (status === 'active') filter.isActive = true;
  else if (status === 'inactive') filter.isActive = false;

  if (search) {
    const regex = { $regex: search.trim(), $options: 'i' };
    filter.$or = [{ name: regex }, { phone: regex }, { gstin: regex }, { city: regex }];
  }

  const suppliers = await Supplier.find(filter).sort({ isActive: -1, createdAt: -1 });
  return suppliers.map((s) => s.toJSON());
}

export async function createSupplier(businessId, data) {
  const openingBalancePaise = Math.max(0, Number(data.openingBalancePaise || 0));
  const supplier = await Supplier.create({
    ...data,
    businessId,
    openingBalancePaise,
    outstandingPaise: openingBalancePaise,
  });
  return supplier.toJSON();
}

export async function getSupplierById(businessId, supplierId) {
  const supplier = await Supplier.findOne({ _id: supplierId, businessId });
  if (!supplier) throw new ApiError(404, 'Supplier not found');

  const [purchases, payments, returns] = await Promise.all([
    Purchase.find({ businessId, supplierId: supplier._id })
      .populate('branchId', 'name code')
      .sort({ purchaseDate: -1 })
      .limit(50),
    SupplierPayment.find({ businessId, supplierId: supplier._id })
      .populate('createdBy', 'name')
      .sort({ paidAt: -1 })
      .limit(50),
    PurchaseReturn.find({ businessId, supplierId: supplier._id })
      .populate('purchaseId', 'purchaseInvoiceNo')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(50),
  ]);

  return {
    supplier: supplier.toJSON(),
    purchases: purchases.map((p) => p.toJSON()),
    payments: payments.map((p) => p.toJSON()),
    returns: returns.map((r) => r.toJSON()),
  };
}

export async function updateSupplier(businessId, supplierId, updates) {
  const supplier = await Supplier.findOneAndUpdate(
    { _id: supplierId, businessId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!supplier) throw new ApiError(404, 'Supplier not found');
  return supplier.toJSON();
}

export async function recordSupplierPayment(
  businessId,
  userId,
  supplierId,
  { amountPaise, method = 'bank_transfer', reference, notes }
) {
  const supplier = await Supplier.findOne({ _id: supplierId, businessId });
  if (!supplier) throw new ApiError(404, 'Supplier not found');

  const payment = await SupplierPayment.create({
    businessId,
    supplierId: supplier._id,
    amountPaise,
    method,
    reference,
    notes,
    paidAt: new Date(),
    createdBy: userId,
  });

  supplier.outstandingPaise = Math.max(0, (supplier.outstandingPaise || 0) - amountPaise);
  await supplier.save();

  return { supplier: supplier.toJSON(), payment: payment.toJSON() };
}
