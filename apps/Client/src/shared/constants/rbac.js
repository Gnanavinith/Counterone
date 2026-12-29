import {
  Building2,
  ChartColumn,
  FileText,
  LayoutDashboard,
  Package,
  ReceiptIndianRupee,
  Settings,
  Shirt,
  Truck,
  UserCog,
  Users,
} from 'lucide-react';

export const ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
  CASHIER: 'cashier',
  INVENTORY_CLERK: 'inventory_clerk',
  ACCOUNTANT: 'accountant',
});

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

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.OWNER]: ALL_PERMISSIONS,
  [ROLES.ADMIN]: ALL_PERMISSIONS.filter(
    (p) =>
      p !== PERMISSIONS.PROFIT_REPORT_READ &&
      p !== PERMISSIONS.BRANCH_COMPARE_READ &&
      p !== PERMISSIONS.AUDIT_READ
  ),
  [ROLES.MANAGER]: [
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
  ],
  [ROLES.CASHIER]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_WRITE,
    PERMISSIONS.INVOICE_READ,
    PERMISSIONS.INVOICE_CREATE,
    PERMISSIONS.COUNTER_MANAGE,
    PERMISSIONS.PAYMENT_CREATE,
  ],
  [ROLES.INVENTORY_CLERK]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_WRITE,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.TRANSFER_MANAGE,
    PERMISSIONS.PURCHASE_READ,
    PERMISSIONS.PURCHASE_WRITE,
  ],
  [ROLES.ACCOUNTANT]: [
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
  ],
});

export function hasPermission(role, permission) {
  if (!permission) return true;
  if (!role) return false;
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}

export const ROLE_LABELS = {
  [ROLES.OWNER]: 'Owner',
  [ROLES.ADMIN]: 'Admin',
  [ROLES.MANAGER]: 'Branch Manager',
  [ROLES.CASHIER]: 'Cashier',
  [ROLES.INVENTORY_CLERK]: 'Inventory',
  [ROLES.ACCOUNTANT]: 'Accountant',
};

export const NAV_STRUCTURE = [
  {
    type: 'link',
    label: 'New Bill',
    to: '/pos',
    icon: ReceiptIndianRupee,
    permission: PERMISSIONS.INVOICE_CREATE,
  },
  {
    type: 'link',
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    permission: PERMISSIONS.REPORT_READ,
  },
  {
    type: 'link',
    label: 'Bills & Returns',
    to: '/invoices',
    icon: FileText,
    permission: PERMISSIONS.INVOICE_READ,
  },
  {
    type: 'link',
    label: 'Products',
    to: '/products',
    icon: Shirt,
    permission: PERMISSIONS.PRODUCT_READ,
  },
  {
    type: 'group',
    key: 'stock',
    label: 'Stock',
    icon: Package,
    children: [
      {
        label: 'Current Stock',
        to: '/inventory/stock',
        permission: PERMISSIONS.INVENTORY_READ,
      },
      {
        label: 'Transfers',
        to: '/inventory/transfers',
        permission: PERMISSIONS.INVENTORY_READ,
      },
      {
        label: 'History',
        to: '/inventory/history',
        permission: PERMISSIONS.INVENTORY_READ,
      },
    ],
  },
  {
    type: 'group',
    key: 'purchasing',
    label: 'Purchasing',
    icon: Truck,
    children: [
      {
        label: 'Purchases',
        to: '/purchasing/purchases',
        permission: PERMISSIONS.PURCHASE_READ,
      },
      {
        label: 'Suppliers',
        to: '/purchasing/suppliers',
        permission: PERMISSIONS.PURCHASE_READ,
      },
    ],
  },
  {
    type: 'link',
    label: 'Customers',
    to: '/customers',
    icon: Users,
    permission: PERMISSIONS.CUSTOMER_READ,
  },
  {
    type: 'link',
    label: 'Branches',
    to: '/branches',
    icon: Building2,
    permission: PERMISSIONS.BRANCH_MANAGE,
  },
  {
    type: 'group',
    key: 'staff',
    label: 'Staff',
    icon: UserCog,
    children: [
      {
        label: 'All Staff',
        to: '/staff',
        end: true,
        permission: PERMISSIONS.EMPLOYEE_MANAGE,
      },
      {
        label: 'Roles & Access',
        to: '/staff/roles',
        permission: PERMISSIONS.EMPLOYEE_MANAGE,
      },
    ],
  },
  {
    type: 'link',
    label: 'Reports',
    to: '/reports',
    icon: ChartColumn,
    permission: PERMISSIONS.REPORT_READ,
  },
  {
    type: 'link',
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
];

export function getNavForRole(role) {
  return NAV_STRUCTURE.reduce((acc, entry) => {
    if (entry.type === 'link') {
      if (hasPermission(role, entry.permission)) acc.push(entry);
    } else if (entry.type === 'group') {
      const allowedChildren = entry.children.filter((c) => hasPermission(role, c.permission));
      if (allowedChildren.length > 0) {
        acc.push({ ...entry, children: allowedChildren });
      }
    }
    return acc;
  }, []);
}

export function getDefaultRouteForRole(role) {
  if (role === ROLES.OWNER || role === ROLES.ADMIN) return '/dashboard';
  if (role === ROLES.CASHIER) return '/pos';
  if (role === ROLES.INVENTORY_CLERK) return '/products';
  if (hasPermission(role, PERMISSIONS.INVOICE_CREATE)) return '/pos';
  if (hasPermission(role, PERMISSIONS.REPORT_READ)) return '/dashboard';
  return '/products';
}
