import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSent(true);
  };

  return (
    <AuthLayout>
      <h1 className="text-[24px] font-semibold leading-[30px] text-gs-heading">
        Forgot password?
      </h1>
      <p className="mt-1.5 text-[14px] text-gs-body">
        No worries, we will send you reset instructions.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Email or Mobile Number
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="name@store.com or +91 98765 43210"
            className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
          />
        </div>

        <button
          type="submit"
          className="h-[44px] w-full rounded-control bg-gs-royal text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          Send Reset Link
        </button>

        {sent && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-control border border-gs-success/30 bg-gs-success-light px-3.5 py-3 text-[13px] font-medium text-gs-success"
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>Verification link sent! Please check your email or SMS.</span>
          </div>
        )}
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gs-bright hover:text-gs-royal"
        >
          <span>←</span>
          <span>Back to login</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
