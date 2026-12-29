import bcrypt from 'bcryptjs';
import { calculateInvoiceTotals } from '@garment-suite/shared';
import { SEED_CONFIG } from './seed.config.js';
import { SeedRegistry } from './seed.helpers.js';
import { loadAllSeedData, validateSeedDataset } from './seed.validate.js';
import { Business } from '../../modules/businesses/business.model.js';
import { Branch } from '../../modules/branches/branch.model.js';
import { User } from '../../modules/auth/user.model.js';
import { Category } from '../../modules/products/category.model.js';
import { Brand } from '../../modules/products/brand.model.js';
import { Product } from '../../modules/products/product.model.js';
import { Variant } from '../../modules/products/variant.model.js';
import { Inventory } from '../../modules/inventory/inventory.model.js';
import { StockMovement } from '../../modules/inventory/stockMovement.model.js';
import { Customer } from '../../modules/customers/customer.model.js';
import { Supplier } from '../../modules/suppliers/supplier.model.js';
import { Purchase } from '../../modules/purchases/purchase.model.js';
import { PurchaseItem } from '../../modules/purchases/purchaseItem.model.js';
import { Invoice } from '../../modules/billing/invoice.model.js';
import { InvoiceItem } from '../../modules/billing/invoiceItem.model.js';
import { Payment } from '../../modules/payments/payment.model.js';
import { SalesReturn } from '../../modules/returns/return.model.js';
import { Expense } from '../../modules/expenses/expense.model.js';
import { Offer } from '../../modules/offers/offer.model.js';
import { Notification } from '../../modules/notifications/notification.model.js';
import { BusinessSettings } from '../../modules/settings/settings.model.js';

export async function runSeed() {
  const data = loadAllSeedData();
  const validation = validateSeedDataset(data);
  if (!validation.valid) {
    throw new Error(`Seed validation failed:\n${validation.errors.join('\n')}`);
  }

  const registry = new SeedRegistry();

  // 1. Businesses
  for (const b of data.businesses) {
    const doc = await Business.findOneAndUpdate(
      { email: b.email },
      { $set: { name: b.name, tradeName: b.tradeName, businessType: b.businessType, gstin: b.gstin, pan: b.pan, phone: b.phone, address: b.address, state: b.state, pinCode: b.pinCode } },
      { upsert: true, new: true }
    );
    registry.set(b.seedKey, doc._id);
  }

  // 2. Branches
  for (const br of data.branches) {
    const businessId = registry.get(br.businessSeedKey);
    const doc = await Branch.findOneAndUpdate(
      { businessId, code: br.code },
      { $set: { name: br.name, type: br.type, phone: br.phone, email: br.email, address: br.address, managerName: br.managerName, isMain: br.isMain } },
      { upsert: true, new: true }
    );
    registry.set(br.seedKey, doc._id);
  }

  // 3. Settings
  for (const s of data.settings) {
    const businessId = registry.get(s.businessSeedKey);
    await BusinessSettings.findOneAndUpdate(
      { businessId },
      { $set: { invoicePrefix: s.invoicePrefix, defaultGstRatePercent: s.defaultGstRatePercent, isTaxInclusive: s.isTaxInclusive, allowNegativeStock: s.allowNegativeStock, printerPaperWidthMm: s.printerPaperWidthMm } },
      { upsert: true, new: true }
    );
  }

  // 4. Users (prefer DEMO_*_EMAIL from .env when configured)
  const roleEmailEnvMap = {
    owner: process.env.DEMO_OWNER_EMAIL,
    admin: process.env.DEMO_ADMIN_EMAIL,
    manager: process.env.DEMO_MANAGER_EMAIL,
    cashier: process.env.DEMO_CASHIER_EMAIL,
    inventory_clerk: process.env.DEMO_INVENTORY_EMAIL,
    accountant: process.env.DEMO_ACCOUNTANT_EMAIL,
  };
  const passwordHash = await bcrypt.hash(SEED_CONFIG.defaultPassword, 12);
  for (const u of data.users) {
    const businessId = registry.get(u.businessSeedKey);
    const branchIds = (u.branchSeedKeys || []).map((k) => registry.get(k));
    const email = (roleEmailEnvMap[u.role] || u.email).trim().toLowerCase();
    const doc = await User.findOneAndUpdate(
      { email },
      { $set: { businessId, branchIds, name: u.name, phone: u.phone, role: u.role, passwordHash, isActive: true } },
      { upsert: true, new: true }
    );
    registry.set(u.seedKey, doc._id);
  }

  // 5. Categories & Brands
  for (const c of data.categories) {
    const businessId = registry.get(c.businessSeedKey);
    const doc = await Category.findOneAndUpdate(
      { businessId, name: c.name },
      { $set: { isActive: true } },
      { upsert: true, new: true }
    );
    registry.set(c.seedKey, doc._id);
  }

  for (const br of data.brands) {
    const businessId = registry.get(br.businessSeedKey);
    const doc = await Brand.findOneAndUpdate(
      { businessId, name: br.name },
      { $set: { isActive: true } },
      { upsert: true, new: true }
    );
    registry.set(br.seedKey, doc._id);
  }

  // 6. Products & Variants
  for (const p of data.products) {
    const businessId = registry.get(p.businessSeedKey);
    const doc = await Product.findOneAndUpdate(
      { businessId, name: p.name },
      { $set: { categoryId: registry.get(p.categorySeedKey), brandId: registry.get(p.brandSeedKey), hsnCode: p.hsnCode, gstRatePercent: p.gstRatePercent, fabric: p.fabric, style: p.style, season: p.season } },
      { upsert: true, new: true }
    );
    registry.set(p.seedKey, doc._id);
  }

  for (const v of data.variants) {
    const businessId = registry.get(v.businessSeedKey);
    const productId = registry.get(v.productSeedKey);
    const doc = await Variant.findOneAndUpdate(
      { businessId, sku: v.sku },
      { $set: { productId, barcode: v.barcode, size: v.size, color: v.color, mrpPaise: v.mrpPaise, sellingPricePaise: v.sellingPricePaise, costPricePaise: v.costPricePaise } },
      { upsert: true, new: true }
    );
    registry.set(v.seedKey, doc._id);
  }

  // 7. Customers & Suppliers
  for (const c of data.customers) {
    const businessId = registry.get(c.businessSeedKey);
    const doc = await Customer.findOneAndUpdate(
      { businessId, phone: c.phone },
      { $set: { name: c.name, email: c.email, tier: c.tier, loyaltyPoints: c.loyaltyPoints } },
      { upsert: true, new: true }
    );
    registry.set(c.seedKey, doc._id);
  }

  for (const s of data.suppliers) {
    const businessId = registry.get(s.businessSeedKey);
    const doc = await Supplier.findOneAndUpdate(
      { businessId, name: s.name },
      { $set: { code: s.code, phone: s.phone, gstin: s.gstin } },
      { upsert: true, new: true }
    );
    registry.set(s.seedKey, doc._id);
  }

  // 8. Purchases (idempotent by purchaseInvoiceNo)
  for (const pur of data.purchases) {
    const businessId = registry.get(pur.businessSeedKey);
    const branchId = registry.get(pur.branchSeedKey);
    const supplierId = registry.get(pur.supplierSeedKey);
    const existing = await Purchase.findOne({ businessId, purchaseInvoiceNo: pur.purchaseInvoiceNo });
    if (existing) {
      registry.set(pur.seedKey, existing._id);
      continue;
    }

    let subtotalPaise = 0;
    let gstPaise = 0;
    const items = pur.items.map((i) => {
      const sub = i.costPricePaise * i.qty;
      const gst = Math.round((sub * i.gstRatePercent) / 100);
      subtotalPaise += sub;
      gstPaise += gst;
      return {
        productId: registry.get(i.productSeedKey),
        variantId: registry.get(i.variantSeedKey),
        qty: i.qty,
        costPricePaise: i.costPricePaise,
        gstRatePercent: i.gstRatePercent,
        lineTotalPaise: sub + gst,
      };
    });

    const totalPaise = subtotalPaise + gstPaise - (pur.discountPaise || 0);
    const purchase = await Purchase.create({
      businessId,
      branchId,
      supplierId,
      purchaseInvoiceNo: pur.purchaseInvoiceNo,
      subtotalPaise,
      discountPaise: pur.discountPaise || 0,
      gstPaise,
      totalPaise,
      paidPaise: pur.paidPaise || 0,
      paymentStatus: pur.paidPaise >= totalPaise ? 'paid' : pur.paidPaise > 0 ? 'partially_paid' : 'unpaid',
    });
    registry.set(pur.seedKey, purchase._id);

    await PurchaseItem.insertMany(items.map((i) => ({ ...i, businessId, purchaseId: purchase._id })));
    for (const item of items) {
      const inv = await Inventory.findOneAndUpdate(
        { businessId, branchId, variantId: item.variantId },
        { $inc: { quantity: item.qty }, $setOnInsert: { productId: item.productId } },
        { upsert: true, new: true }
      );
      await StockMovement.create({
        businessId,
        branchId,
        variantId: item.variantId,
        type: 'purchase',
        quantityDelta: item.qty,
        balanceAfter: inv.quantity,
        referenceId: purchase._id.toString(),
      });
    }
  }

  // 9. Offers
  for (const o of data.offers) {
    const businessId = registry.get(o.businessSeedKey);
    await Offer.findOneAndUpdate(
      { businessId, code: o.code },
      { $set: { name: o.name, discountType: o.discountType, discountValue: o.discountValue, minPurchasePaise: o.minPurchasePaise, maxDiscountPaise: o.maxDiscountPaise, isActive: o.isActive } },
      { upsert: true, new: true }
    );
  }

  // 10. Invoices (idempotent by clientUuid)
  for (const inv of data.invoices) {
    const businessId = registry.get(inv.businessSeedKey);
    const branchId = registry.get(inv.branchSeedKey);
    const existing = await Invoice.findOne({ businessId, clientUuid: inv.clientUuid });
    if (existing) {
      registry.set(inv.seedKey, existing._id);
      continue;
    }

    const mappedItems = inv.items.map((i) => ({
      ...i,
      productId: registry.get(i.productSeedKey),
      variantId: registry.get(i.variantSeedKey),
    }));

    const totals = calculateInvoiceTotals({
      items: mappedItems,
      billDiscountPaise: inv.billDiscountPaise || 0,
      isInterState: inv.isInterState || false,
      isTaxInclusive: inv.isTaxInclusive ?? true,
    });

    const invoice = await Invoice.create({
      businessId,
      branchId,
      clientUuid: inv.clientUuid,
      invoiceNumber: inv.invoiceNumber,
      customerId: inv.customerSeedKey ? registry.get(inv.customerSeedKey) : undefined,
      grossPaise: totals.grossPaise,
      itemDiscountPaise: totals.itemDiscountPaise,
      billDiscountPaise: totals.billDiscountPaise,
      taxablePaise: totals.taxablePaise,
      cgstPaise: totals.cgstPaise,
      sgstPaise: totals.sgstPaise,
      igstPaise: totals.igstPaise,
      totalTaxPaise: totals.totalTaxPaise,
      grandTotalPaise: totals.grandTotalPaise,
    });
    registry.set(inv.seedKey, invoice._id);

    await InvoiceItem.insertMany(
      totals.items.map((i) => ({ ...i, businessId, invoiceId: invoice._id }))
    );

    for (const item of totals.items) {
      const stock = await Inventory.findOneAndUpdate(
        { businessId, branchId, variantId: item.variantId },
        { $inc: { quantity: -item.qty }, $setOnInsert: { productId: item.productId } },
        { upsert: true, new: true }
      );
      await StockMovement.create({
        businessId,
        branchId,
        variantId: item.variantId,
        type: 'sale',
        quantityDelta: -item.qty,
        balanceAfter: stock.quantity,
        referenceId: invoice._id.toString(),
      });
    }
  }

  // 11. Payments (idempotent by clientUuid)
  for (const pay of data.payments) {
    const businessId = registry.get(pay.businessSeedKey);
    const invoiceId = registry.get(pay.invoiceSeedKey);
    const existing = await Payment.findOne({ businessId, clientUuid: pay.clientUuid });
    if (existing) continue;

    await Payment.create({
      businessId,
      clientUuid: pay.clientUuid,
      invoiceId,
      method: pay.method,
      amountPaise: pay.amountPaise,
      reference: pay.reference,
    });

    const invoice = await Invoice.findById(invoiceId);
    if (invoice) {
      invoice.paidPaise += pay.amountPaise;
      invoice.status = invoice.paidPaise >= invoice.grandTotalPaise ? 'paid' : 'partially_paid';
      await invoice.save();
    }
  }

  // 12. Expenses & Notifications
  for (const exp of data.expenses) {
    const businessId = registry.get(exp.businessSeedKey);
    const branchId = registry.get(exp.branchSeedKey);
    await Expense.findOneAndUpdate(
      { businessId, description: exp.description },
      { $set: { branchId, category: exp.category, amountPaise: exp.amountPaise, paymentMethod: exp.paymentMethod } },
      { upsert: true }
    );
  }

  for (const n of data.notifications) {
    const businessId = registry.get(n.businessSeedKey);
    await Notification.findOneAndUpdate(
      { businessId, title: n.title, message: n.message },
      { $set: { type: n.type } },
      { upsert: true }
    );
  }

  // 13. Returns
  for (const ret of data.returns) {
    const businessId = registry.get(ret.businessSeedKey);
    const branchId = registry.get(ret.branchSeedKey);
    const originalInvoiceId = registry.get(ret.invoiceSeedKey);
    const existing = await SalesReturn.findOne({ businessId, originalInvoiceId });
    if (existing) continue;

    const items = ret.items.map((i) => ({
      variantId: registry.get(i.variantSeedKey),
      qty: i.qty,
      unitPricePaise: i.unitPricePaise,
    }));

    const salesReturn = await SalesReturn.create({
      businessId,
      branchId,
      originalInvoiceId,
      customerId: ret.customerSeedKey ? registry.get(ret.customerSeedKey) : undefined,
      type: ret.type,
      reason: ret.reason,
      refundAmountPaise: ret.refundAmountPaise,
      refundMethod: ret.refundMethod,
      items,
    });

    for (const item of items) {
      const stock = await Inventory.findOneAndUpdate(
        { businessId, branchId, variantId: item.variantId },
        { $inc: { quantity: item.qty } },
        { new: true }
      );
      if (stock) {
        await StockMovement.create({
          businessId,
          branchId,
          variantId: item.variantId,
          type: 'return',
          quantityDelta: item.qty,
          balanceAfter: stock.quantity,
          referenceId: salesReturn._id.toString(),
        });
      }
    }
  }

  return { seeded: true, counts: validation.counts };
}
