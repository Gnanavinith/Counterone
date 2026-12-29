import React from 'react';
import { Navigate, Route } from 'react-router-dom';
import RoleRoute from '@/router/RoleRoute.jsx';
import { PERMISSIONS, ROLES, getDefaultRouteForRole, hasPermission } from '@/shared/constants/rbac.js';
import ProductsPage from '@/features/products/pages/ProductsPage.jsx';
import ProductDetailPage from '@/features/products/pages/ProductDetailPage.jsx';
import ProductFormPage from '@/features/products/pages/ProductFormPage.jsx';
import ProductImportPage from '@/features/products/pages/ProductImportPage.jsx';
import StockPage from '@/features/stock/pages/StockPage.jsx';
import TransfersPage from '@/features/stock/pages/TransfersPage.jsx';
import InventoryHistoryPage from '@/features/stock/pages/InventoryHistoryPage.jsx';
import PurchasesPage from '@/features/purchasing/pages/PurchasesPage.jsx';
import SuppliersPage from '@/features/purchasing/pages/SuppliersPage.jsx';
import SupplierDetailPage from '@/features/purchasing/pages/SupplierDetailPage.jsx';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage.jsx';

const ROLE = ROLES.INVENTORY_CLERK;

export function renderInventoryRoutes() {
  return (
    <>
      {hasPermission(ROLE, PERMISSIONS.PRODUCT_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.PRODUCT_READ} />}>
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Route>
      )}

      {hasPermission(ROLE, PERMISSIONS.PRODUCT_WRITE) && (
        <Route element={<RoleRoute permission={PERMISSIONS.PRODUCT_WRITE} />}>
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/import" element={<ProductImportPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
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

      {hasPermission(ROLE, PERMISSIONS.PURCHASE_READ) && (
        <Route element={<RoleRoute permission={PERMISSIONS.PURCHASE_READ} />}>
          <Route path="/purchasing" element={<Navigate to="/purchasing/purchases" replace />} />
          <Route path="/purchasing/purchases" element={<PurchasesPage />} />
          <Route path="/purchasing/suppliers" element={<SuppliersPage />} />
          <Route path="/purchasing/suppliers/:id" element={<SupplierDetailPage />} />
        </Route>
      )}

      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="*" element={<Navigate to={getDefaultRouteForRole(ROLE)} replace />} />
    </>
  );
}
