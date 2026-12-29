import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/router/ProtectedRoute.jsx';
import LoginPage from '@/features/auth/pages/LoginPage.jsx';
import { ROLES } from '@/shared/constants/rbac.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { RoleNavProvider } from '@/shared/hooks/useRoleNav.jsx';
import ownerNav from '@/roles/owner/nav.js';
import { renderOwnerRoutes } from '@/roles/owner/routes.jsx';
import adminNav from '@/roles/admin/nav.js';
import { renderAdminRoutes } from '@/roles/admin/routes.jsx';
import managerNav from '@/roles/manager/nav.js';
import { renderManagerRoutes } from '@/roles/manager/routes.jsx';
import cashierNav from '@/roles/cashier/nav.js';
import { renderCashierRoutes } from '@/roles/cashier/routes.jsx';
import inventoryNav from '@/roles/inventory/nav.js';
import { renderInventoryRoutes } from '@/roles/inventory/routes.jsx';
import accountantNav from '@/roles/accountant/nav.js';
import { renderAccountantRoutes } from '@/roles/accountant/routes.jsx';

const ROLE_CONFIG = {
  [ROLES.OWNER]: { nav: ownerNav, renderRoutes: renderOwnerRoutes },
  [ROLES.ADMIN]: { nav: adminNav, renderRoutes: renderAdminRoutes },
  [ROLES.MANAGER]: { nav: managerNav, renderRoutes: renderManagerRoutes },
  [ROLES.CASHIER]: { nav: cashierNav, renderRoutes: renderCashierRoutes },
  [ROLES.INVENTORY_CLERK]: { nav: inventoryNav, renderRoutes: renderInventoryRoutes },
  [ROLES.ACCOUNTANT]: { nav: accountantNav, renderRoutes: renderAccountantRoutes },
};

export default function AppRouter() {
  const role = useAuthStore((s) => s.user?.role);
  const activeRole = role ? ROLE_CONFIG[role] : null;

  return (
    <BrowserRouter>
      <RoleNavProvider nav={activeRole?.nav || []}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            {activeRole ? activeRole.renderRoutes() : <Route path="*" element={null} />}
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </RoleNavProvider>
    </BrowserRouter>
  );
}
