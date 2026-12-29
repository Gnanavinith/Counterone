import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import AuthLayout from '@/shared/layouts/AuthLayout.jsx';
import LoginForm from '@/features/auth/components/LoginForm.jsx';
import { authApi } from '@/features/auth/services/authApi.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { getDefaultRouteForRole } from '@/shared/constants/rbac.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const setSelectedBranchId = useBranchStore((s) => s.setSelectedBranchId);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (accessToken && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [accessToken, user, navigate]);

  const handleLogin = async ({ email, password }) => {
    setError('');
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const data = res.data;
      setSession(data);
      if (data.branches?.length) {
        setSelectedBranchId(data.branches[0].id);
      }
      navigate(getDefaultRouteForRole(data.user?.role), { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 px-3.5 py-2.5 text-sm text-[var(--danger)]"
        >
          <AlertCircle size={18} strokeWidth={1.75} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <LoginForm onSubmit={handleLogin} isLoading={loading} />
    </AuthLayout>
  );
}
