import React from 'react';
import { Navigate, Route } from 'react-router-dom';
import RoleRoute from '@/router/RoleRoute.jsx';
import { PERMISSIONS, ROLES, getDefaultRouteForRole, hasPermission } from '@/shared/constants/rbac.js';
import PosPage from '@/features/billing/pages/PosPage.jsx';
import InvoicesPage from '@/features/billing/pages/InvoicesPage.jsx';
import InvoiceDetailPage from '@/features/billing/pages/InvoiceDetailPage.jsx';
import ProductsPage from '@/features/products/pages/ProductsPage.jsx';
import ProductDetailPage from '@/features/products/pages/ProductDetailPage.jsx';
import StockPage from '@/features/stock/pages/StockPage.jsx';
import TransfersPage from '@/features/stock/pages/TransfersPage.jsx';
import InventoryHistoryPage from '@/features/stock/pages/InventoryHistoryPage.jsx';
import CustomersPage from '@/features/customers/pages/CustomersPage.jsx';
import CustomerDetailPage from '@/features/customers/pages/CustomerDetailPage.jsx';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage.jsx';

const ROLE = ROLES.CASHIER;

export function renderCashierRoutes() {
  return (
    <>
      {hasPermission(ROLE, PERMISSIONS.INVOICE_CREATE) && (
        <Route element={<RoleRoute permission={PERMISSIONS.INVOICE_CREATE} />}>
          <Route path="/pos" element={<PosPage />} />
        </Route>
      )}

      {hasPermission(ROLE, PERMISSIONS.INVOICE_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.INVOICE_READ} />}>
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
        </Route>
      )}

      {hasPermission(ROLE, PERMISSIONS.PRODUCT_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.PRODUCT_READ} />}>
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<RoleRoute permission={PERMISSIONS.PRODUCT_WRITE} />} />
          <Route path="/products/import" element={<RoleRoute permission={PERMISSIONS.PRODUCT_WRITE} />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Route>
      )}

      {hasPermission(ROLE, PERMISSIONS.INVENTORY_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.INVENTORY_READ} />}>
          <Route path="/inventory" element={<Navigate to="/inventory/stock" replace />} />
          <Route path="/inventory/stock" element={<StockPage />} />
          <Route path="/inventory/transfers" element={<TransfersPage />} />
          <Route path="/inventory/history" element={<InventoryHistoryPage />} />
        </Route>
      )}

      {hasPermission(ROLE, PERMISSIONS.CUSTOMER_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.CUSTOMER_READ} />}>
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
        </Route>
      )}

      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="*" element={<Navigate to={getDefaultRouteForRole(ROLE)} replace />} />
    </>
  );
}
