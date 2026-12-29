import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { authApi } from '../../features/auth/api.js';
import { useAuthStore } from '../../stores/authStore.js';

const BUSINESS_TYPES = [
  'Retail Store (Apparel & Footwear)',
  'Wholesale & Distribution',
  'Boutique / Designer Studio',
  'Multi-Branch Chain',
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [form, setForm] = useState({
    ownerName: '',
    businessName: '',
    email: '',
    mobile: '',
    businessType: BUSINESS_TYPES[0],
    password: '',
    confirmPassword: '',
    acceptedTerms: true,
  });
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return;
    }
    const res = await authApi.register({
      name: form.ownerName,
      businessName: form.businessName,
      email: form.email,
      phone: form.mobile,
      password: form.password,
    });
    setSession(res.data);
    navigate('/dashboard');
  };

  return (
    <AuthLayout>
      <h1 className="text-[24px] font-semibold leading-[30px] text-gs-heading">
        Create your business account
      </h1>
      <p className="mt-1.5 text-[14px] text-gs-body">
        Get started with Garment Suite in less than 2 minutes
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
              Business Owner Name
            </label>
            <input
              type="text"
              required
              value={form.ownerName}
              onChange={(e) => updateField('ownerName', e.target.value)}
              placeholder="e.g. Aravind V"
              className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
              Business Name
            </label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => updateField('businessName', e.target.value)}
              placeholder="e.g. Apex Apparel Retail"
              className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="name@business.com"
              className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={form.mobile}
              onChange={(e) => updateField('mobile', e.target.value)}
              placeholder="+91 98765 43210"
              className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Business Type
          </label>
          <select
            value={form.businessType}
            onChange={(e) => updateField('businessType', e.target.value)}
            className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
          >
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="••••••••"
                className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface pl-3.5 pr-11 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-medium text-gs-muted hover:text-gs-heading"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
              Confirm Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="••••••••"
              className="h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[14px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 pt-1 text-[13px] text-gs-body">
          <input
            type="checkbox"
            required
            checked={form.acceptedTerms}
            onChange={(e) => updateField('acceptedTerms', e.target.checked)}
            className="h-4 w-4 rounded border-gs-border text-gs-royal focus:ring-gs-bright"
          />
          <span>
            I agree to the{' '}
            <a href="#terms" className="font-medium text-gs-bright hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#privacy" className="font-medium text-gs-bright hover:underline">
              Privacy Policy
            </a>
          </span>
        </label>

        <button
          type="submit"
          className="h-[44px] w-full rounded-control bg-gs-royal text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          Create Account
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-gs-body">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-gs-bright hover:text-gs-royal">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
