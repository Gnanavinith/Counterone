import { z } from 'zod';
import { INVOICE_STATUS_VALUES, PAYMENT_METHOD_VALUES } from './constants.js';

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  deviceId: z.string().trim().optional(),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8),
  businessName: z.string().trim().min(2).max(150),
  phone: z.string().trim().optional(),
  businessType: z.string().trim().optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(1).max(64),
  barcode: z.string().trim().max(64).optional().or(z.literal('')),
  size: z.string().trim().max(20).optional().default(''),
  color: z.string().trim().max(40).optional().default(''),
  attributes: z.record(z.string().trim().max(40), z.string().trim().max(60)).optional().default({}),
  unit: z.string().trim().max(16).optional().default('pcs'),
  mrpPaise: z.number().int().min(0),
  sellingPricePaise: z.number().int().min(0),
  wholesalePricePaise: z.number().int().min(0).optional().default(0),
  minWholesaleQty: z.number().int().min(1).optional().default(1),
  costPricePaise: z.number().int().min(0).optional().default(0),
  initialStock: z.number().int().min(0).optional().default(0),
});

export const productSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1000).optional(),
  productType: z.enum(['single', 'size_color', 'custom']).optional().default('size_color'),
  customAttributes: z.array(z.string().trim().min(1).max(40)).max(2).optional().default([]),
  customSizesToSave: z.array(z.string().trim().min(1).max(20)).optional().default([]),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  branchId: z.string().optional(),
  hsnCode: z.string().trim().max(16).optional().or(z.literal('')),
  gstRatePercent: z.number().min(0).max(28).optional().default(5),
  unit: z.string().trim().max(16).optional(),
  fabric: z.string().trim().max(80).optional(),
  style: z.string().trim().max(80).optional(),
  season: z.string().trim().max(40).optional(),
  variants: z.array(variantSchema).min(1),
});

export const customerSchema = z.object({
  clientUuid: z.string().trim().optional(),
  type: z.enum(['retail', 'wholesale']).optional().default('retail'),
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(15),
  email: z.string().trim().email().optional().or(z.literal('')),
  gstin: z.string().trim().max(15).optional().or(z.literal('')),
  state: z.string().trim().max(60).optional(),
  address: z.string().trim().max(300).optional(),
  priceLevel: z.enum(['retail', 'wholesale']).optional(),
  creditLimitPaise: z.number().int().min(0).optional().default(0),
  creditDueDays: z.number().int().min(0).optional().default(0),
  tier: z.enum(['regular', 'silver', 'gold', 'platinum']).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const invoiceItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  name: z.string().trim().min(1),
  sku: z.string().trim().min(1),
  hsnCode: z.string().trim().optional(),
  qty: z.number().int().positive(),
  unitPricePaise: z.number().int().min(0),
  discountPaise: z.number().int().min(0).optional().default(0),
  gstRatePercent: z.number().min(0).max(28).optional().default(5),
});

export const invoicePaymentLineSchema = z.object({
  method: z.enum(PAYMENT_METHOD_VALUES),
  amountPaise: z.number().int().positive(),
  reference: z.string().trim().optional(),
});

export const invoiceSchema = z.object({
  branchId: z.string().min(1),
  clientUuid: z.string().trim().min(1),
  invoiceNumber: z.string().trim().min(1).max(24).optional(),
  customerId: z.string().optional(),
  heldInvoiceId: z.string().optional(),
  mode: z.enum(['retail', 'wholesale']).optional(),
  documentType: z.enum(['tax_invoice', 'bill_of_supply']).optional().default('tax_invoice'),
  approveCreditOverride: z.boolean().optional().default(false),
  status: z.enum(INVOICE_STATUS_VALUES).optional(),
  isInterState: z.boolean().optional(),
  isTaxInclusive: z.boolean().optional(),
  billDiscountPaise: z.number().int().min(0).optional().default(0),
  notes: z.string().trim().max(500).optional(),
  issuedAt: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1),
  payments: z.array(invoicePaymentLineSchema).optional().default([]),
});

export const paymentSchema = z.object({
  clientUuid: z.string().trim().min(1),
  invoiceId: z.string().min(1),
  method: z.enum(PAYMENT_METHOD_VALUES),
  amountPaise: z.number().int().positive(),
  reference: z.string().trim().optional(),
  paidAt: z.string().optional(),
});

export const syncOperationSchema = z.object({
  clientUuid: z.string().trim().min(1),
  entity: z.enum(['invoice', 'payment', 'customer']),
  action: z.enum(['create', 'update', 'delete']),
  payload: z.record(z.unknown()),
  createdAt: z.string().optional(),
});

export const syncPushSchema = z.object({
  deviceId: z.string().trim().min(1),
  operations: z.array(syncOperationSchema).min(1),
});
