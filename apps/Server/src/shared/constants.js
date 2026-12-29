export const ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
  CASHIER: 'cashier',
  INVENTORY_CLERK: 'inventory_clerk',
  ACCOUNTANT: 'accountant',
});

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

export const PERMISSIONS = Object.freeze({
  BUSINESS_MANAGE: 'business:manage',
  BRANCH_MANAGE: 'branch:manage',
  PRODUCT_READ: 'product:read',
  PRODUCT_WRITE: 'product:write',
  INVENTORY_READ: 'inventory:read',
  INVENTORY_ADJUST: 'inventory:adjust',
  TRANSFER_MANAGE: 'transfer:manage',
  PURCHASE_READ: 'purchase:read',
  PURCHASE_WRITE: 'purchase:write',
  SUPPLIER_PAYMENT: 'supplier:payment',
  CUSTOMER_READ: 'customer:read',
  CUSTOMER_WRITE: 'customer:write',
  INVOICE_READ: 'invoice:read',
  INVOICE_CREATE: 'invoice:create',
  INVOICE_CANCEL: 'invoice:cancel',
  DISCOUNT_APPROVE: 'discount:approve',
  CREDIT_APPROVE: 'credit:approve',
  COUNTER_MANAGE: 'counter:manage',
  PAYMENT_CREATE: 'payment:create',
  RETURN_READ: 'return:read',
  RETURN_CREATE: 'return:create',
  EXPENSE_READ: 'expense:read',
  EXPENSE_WRITE: 'expense:write',
  REPORT_READ: 'report:read',
  PROFIT_REPORT_READ: 'report:profit',
  BRANCH_COMPARE_READ: 'report:branches',
  AUDIT_READ: 'audit:read',
  EMPLOYEE_MANAGE: 'employee:manage',
  SETTINGS_MANAGE: 'settings:manage',
});

const ALL_PERMISSIONS = Object.freeze(Object.values(PERMISSIONS));
const ADMIN_PERMISSIONS = Object.freeze(
  ALL_PERMISSIONS.filter(
    (perm) =>
      perm !== PERMISSIONS.PROFIT_REPORT_READ &&
      perm !== PERMISSIONS.BRANCH_COMPARE_READ &&
      perm !== PERMISSIONS.AUDIT_READ
  )
);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.OWNER]: ALL_PERMISSIONS,
  [ROLES.ADMIN]: ADMIN_PERMISSIONS,
  [ROLES.MANAGER]: Object.freeze([
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_WRITE,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.TRANSFER_MANAGE,
    PERMISSIONS.PURCHASE_READ,
    PERMISSIONS.PURCHASE_WRITE,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_WRITE,
    PERMISSIONS.INVOICE_READ,
    PERMISSIONS.INVOICE_CREATE,
    PERMISSIONS.INVOICE_CANCEL,
    PERMISSIONS.DISCOUNT_APPROVE,
    PERMISSIONS.CREDIT_APPROVE,
    PERMISSIONS.COUNTER_MANAGE,
    PERMISSIONS.PAYMENT_CREATE,
    PERMISSIONS.RETURN_READ,
    PERMISSIONS.RETURN_CREATE,
    PERMISSIONS.REPORT_READ,
  ]),
  [ROLES.CASHIER]: Object.freeze([
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_WRITE,
    PERMISSIONS.INVOICE_READ,
    PERMISSIONS.INVOICE_CREATE,
    PERMISSIONS.COUNTER_MANAGE,
    PERMISSIONS.PAYMENT_CREATE,
  ]),
  [ROLES.INVENTORY_CLERK]: Object.freeze([
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_WRITE,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.TRANSFER_MANAGE,
    PERMISSIONS.PURCHASE_READ,
    PERMISSIONS.PURCHASE_WRITE,
  ]),
  [ROLES.ACCOUNTANT]: Object.freeze([
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.PURCHASE_READ,
    PERMISSIONS.SUPPLIER_PAYMENT,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.INVOICE_READ,
    PERMISSIONS.RETURN_READ,
    PERMISSIONS.EXPENSE_READ,
    PERMISSIONS.EXPENSE_WRITE,
    PERMISSIONS.REPORT_READ,
  ]),
});

export const PAYMENT_METHODS = Object.freeze({
  CASH: 'cash',
  UPI: 'upi',
  CARD: 'card',
  CREDIT: 'credit',
  RAZORPAY: 'razorpay',
  CREDIT_NOTE: 'credit_note',
  BANK_TRANSFER: 'bank_transfer',
});

export const PAYMENT_METHOD_VALUES = Object.freeze(Object.values(PAYMENT_METHODS));

export const INVOICE_STATUS = Object.freeze({
  DRAFT: 'draft',
  HELD: 'held',
  ISSUED: 'issued',
  PARTIALLY_PAID: 'partially_paid',
  PAID: 'paid',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
});

export const INVOICE_STATUS_VALUES = Object.freeze(Object.values(INVOICE_STATUS));
