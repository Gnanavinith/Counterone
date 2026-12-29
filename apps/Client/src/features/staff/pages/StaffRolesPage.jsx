import React from 'react';
import { Check, Minus } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { PERMISSIONS, ROLE_LABELS, ROLES, hasPermission } from '@/shared/constants/rbac.js';

const ORDERED_ROLES = [
  ROLES.OWNER,
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.CASHIER,
  ROLES.INVENTORY_CLERK,
  ROLES.ACCOUNTANT,
];

const CAPABILITY_ROWS = [
  { label: 'POS Billing & Hold Bills', permission: PERMISSIONS.INVOICE_CREATE },
  { label: 'Open & Close Counter', permission: PERMISSIONS.COUNTER_MANAGE },
  { label: 'View Bills (Cashier: own only)', permission: PERMISSIONS.INVOICE_READ },
  { label: 'Cancel Bills', permission: PERMISSIONS.INVOICE_CANCEL },
  { label: 'Process Returns & Exchanges', permission: PERMISSIONS.RETURN_CREATE },
  { label: 'Approve Discounts', permission: PERMISSIONS.DISCOUNT_APPROVE },
  { label: 'Approve Credit Limit Override', permission: PERMISSIONS.CREDIT_APPROVE },
  { label: 'View Products & Prices', permission: PERMISSIONS.PRODUCT_READ },
  { label: 'Add & Edit Products', permission: PERMISSIONS.PRODUCT_WRITE },
  { label: 'Adjust Stock & Transfers', permission: PERMISSIONS.INVENTORY_ADJUST },
  { label: 'Purchases & Suppliers', permission: PERMISSIONS.PURCHASE_WRITE },
  { label: 'Supplier Payments', permission: PERMISSIONS.SUPPLIER_PAYMENT },
  { label: 'Manage Buyers & Dues', permission: PERMISSIONS.CUSTOMER_WRITE },
  { label: 'Sales, GST & Stock Reports', permission: PERMISSIONS.REPORT_READ },
  { label: 'Profit & Loss Report', permission: PERMISSIONS.PROFIT_REPORT_READ },
  { label: 'Branch Comparison', permission: PERMISSIONS.BRANCH_COMPARE_READ },
  { label: 'Audit Log', permission: PERMISSIONS.AUDIT_READ },
  { label: 'Manage Branches', permission: PERMISSIONS.BRANCH_MANAGE },
  { label: 'Manage Staff (Admin: below Admin)', permission: PERMISSIONS.EMPLOYEE_MANAGE },
  { label: 'Shop & GST Settings', permission: PERMISSIONS.SETTINGS_MANAGE },
];

export default function StaffRolesPage() {
  return (
    <DashboardLayout title="Roles & Access">
      <div className="card overflow-x-auto">
        <p className="caption mb-4">
          Read-only permission matrix enforced on the server for every API request.
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Capability</th>
              {ORDERED_ROLES.map((role) => (
                <th key={role} className="text-center">
                  {ROLE_LABELS[role]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CAPABILITY_ROWS.map((row) => (
              <tr key={row.label}>
                <td className="font-medium">{row.label}</td>
                {ORDERED_ROLES.map((role) => {
                  const allowed = hasPermission(role, row.permission);
                  return (
                    <td key={role} className="text-center">
                      {allowed ? (
                        <Check
                          size={18}
                          strokeWidth={1.75}
                          className="mx-auto text-[var(--success)]"
                        />
                      ) : (
                        <Minus
                          size={18}
                          strokeWidth={1.75}
                          className="mx-auto text-[var(--muted)]"
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
