import React, { useState } from 'react';

export default function BusinessProfileForm({ onSave }) {
  const [form, setForm] = useState({
    businessName: 'Garment Suite Retail Pvt. Ltd.',
    ownerName: 'Aravind V',
    phone: '+91 98765 43210',
    email: 'contact@garmentsuite.com',
    gstin: '33AABCA1234F1Z5',
    pan: 'AABCA1234F',
    address: '128 Maple Heights, Ukkadam, Coimbatore',
    state: 'Tamil Nadu',
    pinCode: '641001',
    country: 'India',
  });

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="rounded-card border border-gs-border bg-gs-surface p-6 shadow-card">
      <h2 className="text-[18px] font-semibold text-gs-heading">Official Business Profile</h2>
      <p className="mt-1 text-[13px] text-gs-muted">
        This information is used on tax invoices, purchase orders, receipts, and government filing reports.
      </p>

      {/* Business Logo */}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-card-sm border border-gs-border bg-gs-primary-light text-[13px] font-bold text-gs-navy">
          GARMENT
        </div>
        <div>
          <div className="text-[13px] font-semibold text-gs-heading">Business Logo</div>
          <div className="text-[11px] text-gs-muted">
            Upload a square PNG or JPG, recommended size 512×512px. Max 2MB.
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="h-9 rounded-control bg-gs-royal px-3.5 text-[12px] font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Upload New Logo
            </button>
            <button
              type="button"
              className="h-9 rounded-control border border-gs-danger/30 px-3 text-[12px] font-semibold text-gs-danger hover:bg-gs-danger-light"
            >
              Remove
            </button>
          </div>
        </div>
      </div>

      {/* Form Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Business Name *
          </label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => update('businessName', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Owner Name / Proprietor *
          </label>
          <input
            type="text"
            value={form.ownerName}
            onChange={(e) => update('ownerName', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Mobile Number *
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Business Email Address *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">GSTIN *</label>
          <input
            type="text"
            value={form.gstin}
            onChange={(e) => update('gstin', e.target.value)}
            className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">PAN *</label>
          <input
            type="text"
            value={form.pan}
            onChange={(e) => update('pan', e.target.value)}
            className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            Registered Business Address *
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">State *</label>
          <select
            value={form.state}
            onChange={(e) => update('state', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border bg-gs-surface px-3 text-[14px] text-gs-heading"
          >
            <option>Tamil Nadu</option>
            <option>Karnataka</option>
            <option>Maharashtra</option>
            <option>Kerala</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
            PIN Code *
          </label>
          <input
            type="text"
            value={form.pinCode}
            onChange={(e) => update('pinCode', e.target.value)}
            className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3.5 text-[14px] text-gs-heading"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">Country *</label>
          <select
            value={form.country}
            onChange={(e) => update('country', e.target.value)}
            className="h-[44px] w-full rounded-control border border-gs-border bg-gs-surface px-3 text-[14px] text-gs-heading"
          >
            <option>India</option>
          </select>
        </div>
      </div>

      {/* Verified Banner */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-control border border-gs-success/30 bg-gs-success-light px-4 py-3">
        <div>
          <div className="text-[13px] font-semibold text-gs-success">
            ✓ Business Identity Verified
          </div>
          <div className="text-[12px] text-gs-body">
            KYC, GSTIN, and PAN records are linked and verified.
          </div>
        </div>
        <span className="rounded bg-gs-surface px-2.5 py-1 text-[11px] font-semibold text-gs-success">
          KYC Verified · Active
        </span>
      </div>

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          className="h-[42px] rounded-control border border-gs-border bg-gs-surface px-4 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
        >
          Discard Changes
        </button>
        <button
          type="button"
          onClick={() => onSave?.(form)}
          className="h-[42px] rounded-control bg-gs-royal px-5 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
