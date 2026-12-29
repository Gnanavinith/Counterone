import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import RoleRoute from './RoleRoute.jsx';
import { PERMISSIONS } from '@/shared/constants/rbac.js';
import LoginPage from '@/features/auth/pages/LoginPage.jsx';
import DashboardPage from '@/features/reports/pages/DashboardPage.jsx';
import PosPage from '@/features/billing/pages/PosPage.jsx';
import InvoicesPage from '@/features/billing/pages/InvoicesPage.jsx';
import InvoiceDetailPage from '@/features/billing/pages/InvoiceDetailPage.jsx';
import ProductsPage from '@/features/products/pages/ProductsPage.jsx';
import ProductFormPage from '@/features/products/pages/ProductFormPage.jsx';
import ProductDetailPage from '@/features/products/pages/ProductDetailPage.jsx';
import StockPage from '@/features/stock/pages/StockPage.jsx';
import TransfersPage from '@/features/stock/pages/TransfersPage.jsx';
import InventoryHistoryPage from '@/features/stock/pages/InventoryHistoryPage.jsx';
import PurchasesPage from '@/features/purchasing/pages/PurchasesPage.jsx';
import SuppliersPage from '@/features/purchasing/pages/SuppliersPage.jsx';
import SupplierDetailPage from '@/features/purchasing/pages/SupplierDetailPage.jsx';
import StaffPage from '@/features/staff/pages/StaffPage.jsx';
import StaffDetailPage from '@/features/staff/pages/StaffDetailPage.jsx';
import StaffRolesPage from '@/features/staff/pages/StaffRolesPage.jsx';
import CustomersPage from '@/features/customers/pages/CustomersPage.jsx';
import CustomerDetailPage from '@/features/customers/pages/CustomerDetailPage.jsx';
import ReturnsPage from '@/features/billing/pages/ReturnsPage.jsx';
import BranchesPage from '@/features/branches/pages/BranchesPage.jsx';
import ReportsPage from '@/features/reports/pages/ReportsPage.jsx';
import SettingsPage from '@/features/settings/pages/SettingsPage.jsx';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute permission={PERMISSIONS.REPORT_READ} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.INVOICE_CREATE} />}>
            <Route path="/pos" element={<PosPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.INVOICE_READ} />}>
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.RETURN_READ} />}>
            <Route path="/returns" element={<ReturnsPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.PRODUCT_READ} />}>
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.PRODUCT_WRITE} />}>
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.INVENTORY_READ} />}>
            <Route path="/inventory" element={<Navigate to="/inventory/stock" replace />} />
            <Route path="/inventory/stock" element={<StockPage />} />
            <Route path="/inventory/transfers" element={<TransfersPage />} />
            <Route path="/inventory/history" element={<InventoryHistoryPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.PURCHASE_READ} />}>
            <Route path="/purchasing" element={<Navigate to="/purchasing/purchases" replace />} />
            <Route path="/purchasing/purchases" element={<PurchasesPage />} />
            <Route path="/purchasing/suppliers" element={<SuppliersPage />} />
            <Route path="/purchasing/suppliers/:id" element={<SupplierDetailPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.EMPLOYEE_MANAGE} />}>
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/staff/roles" element={<StaffRolesPage />} />
            <Route path="/staff/:id" element={<StaffDetailPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.CUSTOMER_READ} />}>
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.BRANCH_MANAGE} />}>
            <Route path="/branches" element={<BranchesPage />} />
          </Route>

          <Route element={<RoleRoute permission={PERMISSIONS.SETTINGS_MANAGE} />}>
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
