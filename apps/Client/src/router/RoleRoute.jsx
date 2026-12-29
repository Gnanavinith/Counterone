import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { getDefaultRouteForRole, hasPermission } from '@/shared/constants/rbac.js';

export default function RoleRoute({ permission }) {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  if (!hasPermission(user.role, permission)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
