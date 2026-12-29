import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '@/features/auth/services/authApi.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { SkeletonShell } from '@/shared/components/StateViews.jsx';

export default function ProtectedRoute() {
  const location = useLocation();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const setUserContext = useAuthStore((s) => s.setUserContext);
  const clearSession = useAuthStore((s) => s.clearSession);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const setSelectedBranchId = useBranchStore((s) => s.setSelectedBranchId);

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authApi.me(),
    enabled: Boolean(accessToken && !user),
    retry: false,
  });

  useEffect(() => {
    if (meQuery.data?.data) {
      const { user: fetchedUser, business, branches } = meQuery.data.data;
      setUserContext({ user: fetchedUser, business, branches });
      if (!selectedBranchId && branches?.length) {
        setSelectedBranchId(branches[0].id);
      }
    }
  }, [meQuery.data, setUserContext, selectedBranchId, setSelectedBranchId]);

  useEffect(() => {
    if (meQuery.isError) {
      clearSession();
    }
  }, [meQuery.isError, clearSession]);

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user && meQuery.isLoading) {
    return <SkeletonShell />;
  }

  if (!user && meQuery.isError) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
