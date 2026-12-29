import React, { createContext, useContext } from 'react';
import { getNavForRole } from '@/shared/constants/rbac.js';
import { useAuthStore } from '@/shared/stores/authStore.js';

const RoleNavContext = createContext(null);

export function RoleNavProvider({ nav, children }) {
  return <RoleNavContext.Provider value={nav}>{children}</RoleNavContext.Provider>;
}

export function useRoleNav() {
  const contextNav = useContext(RoleNavContext);
  const role = useAuthStore((s) => s.user?.role);
  return contextNav || getNavForRole(role);
}
