import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { getDefaultRouteForRole, hasPermission } from '../lib/rbac.js';

export default function RoleRoute({ permission }) {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  if (!hasPermission(user.role, permission)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
