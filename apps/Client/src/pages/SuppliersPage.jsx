import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const SUPPLIERS = [
  { id: 'SUP-042', name: 'Apex Garments Ltd.', phone: '+91 98450 11223', gstin: '33AABCA1234F1Z5', purchases: 845000, pos: 18, balance: 124000, status: 'Partially Paid' },
  { id: 'SUP-043', name: 'Tiny Threads Ltd.', phone: '+91 98760 44556', gstin: '27BBBCD5678G1Z2', purchases: 382000, pos: 9, balance: 0, status: 'Paid' },
  { id: 'SUP-044', name: 'Zenith Footwear Co.', phone: '+91 99001 77889', gstin: '29CCCZE9012H1Z8', purchases: 421000, pos: 11, balance: 197400, status: 'Overdue' },
  { id: 'SUP-045', name: 'Bloom Fabrics Inc.', phone: '+91 91234 55667', gstin: '07DDDBF3456J1Z1', purchases: 194500, pos: 6, balance: 0, status: 'Paid' },
];

const PAY_BADGE = {
  Paid: 'bg-gs-success-light text-gs-success',
  'Partially Paid': 'bg-gs-warning-light text-gs-warning',
  Overdue: 'bg-gs-danger-light text-gs-danger',
};

export default function SuppliersPage() {
  const [query, setQuery] = useState('');
  const [payFilter, setPayFilter] = useState('All');

  const filtered = SUPPLIERS.filter(
    (s) =>
      (s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.gstin.toLowerCase().includes(query.toLowerCase()) ||
        s.phone.includes(query)) &&
      (payFilter === 'All' || s.status === payFilter)
  );

  return (
    <DashboardLayout breadcrumb="Suppliers / Supplier Directory">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Supplier Management</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Manage apparel vendors, GSTIN records, purchase orders, and outstanding payables.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Export Suppliers
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            + Add Supplier
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Total Suppliers</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">48</div>
          <div className="mt-1 text-[12px] text-gs-muted">42 active · 6 inactive</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Total Purchases (MTD)</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹18,42,500.00
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">14 invoices this month</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Outstanding Balance</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-warning">
            ₹3,21,400.00
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">3 suppliers due</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Payments Cleared</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹15,21,100.00
          </div>
          <div className="mt-1 text-[12px] text-gs-success">+12.4% MoM</div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search supplier name, GSTIN, phone..."
            className="h-[42px] min-w-[240px] flex-1 rounded-control border border-gs-border px-3.5 text-[13px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none"
          />
          <select
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value)}
            className="h-[42px] rounded-control border border-gs-border bg-gs-surface px-3 text-[13px] text-gs-heading"
          >
            <option value="All">Payment Status: All</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPayFilter('All');
            }}
            className="text-[13px] font-medium text-gs-bright hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Supplier Table */}
      <div className="overflow-hidden rounded-card border border-gs-border bg-gs-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gs-border bg-gs-bg/50 text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
                <th className="px-4 py-3">Supplier Name</th>
                <th className="px-4 py-3">Contact Number</th>
                <th className="px-4 py-3">GSTIN</th>
                <th className="px-4 py-3 text-right">Total Purchases</th>
                <th className="px-4 py-3 text-right">Outstanding Balance</th>
                <th className="px-4 py-3">Payment Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gs-bg/40">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gs-heading">{s.name}</div>
                    <div className="tabular-nums text-[11px] text-gs-bright">{s.id}</div>
                  </td>
                  <td className="tabular-nums px-4 py-3 text-gs-heading">{s.phone}</td>
                  <td className="tabular-nums px-4 py-3">{s.gstin}</td>
                  <td className="tabular-nums px-4 py-3 text-right">
                    <div className="font-semibold text-gs-heading">
                      ₹{s.purchases.toLocaleString('en-IN')}.00
                    </div>
                    <div className="text-[11px] text-gs-muted">{s.pos} POs</div>
                  </td>
                  <td
                    className={`tabular-nums px-4 py-3 text-right font-semibold ${
                      s.balance > 0 ? 'text-gs-warning' : 'text-gs-heading'
                    }`}
                  >
                    ₹{s.balance.toLocaleString('en-IN')}.00
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-md px-2.5 py-0.5 text-[12px] font-medium ${PAY_BADGE[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        className="rounded border border-gs-border px-2.5 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                      >
                        History
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
