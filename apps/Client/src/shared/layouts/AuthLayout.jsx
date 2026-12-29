import React from 'react';
import BrandLogo from '@/shared/components/BrandLogo.jsx';

export default function AuthLayout({ children }) {
  return (
    <div className="auth-bg flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <span className="caption">Billing &amp; Inventory</span>
        </div>
        <div className="card page-enter">{children}</div>
      </div>
    </div>
  );
}
