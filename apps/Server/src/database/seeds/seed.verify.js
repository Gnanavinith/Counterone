import { Business } from '../../modules/businesses/business.model.js';
import { Branch } from '../../modules/branches/branch.model.js';
import { User } from '../../modules/auth/user.model.js';
import { Product } from '../../modules/products/product.model.js';
import { Variant } from '../../modules/products/variant.model.js';
import { Inventory } from '../../modules/inventory/inventory.model.js';
import { Invoice } from '../../modules/billing/invoice.model.js';
import { Payment } from '../../modules/payments/payment.model.js';

export async function verifySeededDatabase() {
  const [businesses, branches, users, products, variants, inventory, invoices, payments] =
    await Promise.all([
      Business.countDocuments(),
      Branch.countDocuments(),
      User.countDocuments(),
      Product.countDocuments(),
      Variant.countDocuments(),
      Inventory.countDocuments(),
      Invoice.countDocuments(),
      Payment.countDocuments(),
    ]);

  return {
    businesses,
    branches,
    users,
    products,
    variants,
    inventory,
    invoices,
    payments,
  };
}
