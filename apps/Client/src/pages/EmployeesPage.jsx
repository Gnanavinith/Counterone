import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const STAFF = [
  { id: 'EMP-012', initials: 'RS', name: 'Rohan Sharma', role: 'Senior Sales Associate', branch: 'Main Flagship', phone: '+91 98765 43210', email: 'rohan.s@garmentsuite.com', sales: '₹2,45,800.00', orders: '142 orders', lastActive: 'Today, 11:42 AM', status: 'Active' },
  { id: 'EMP-014', initials: 'MJ', name: 'Meera Joshi', role: 'Store Manager', branch: 'Main Flagship', phone: '+91 91234 56789', email: 'meera.j@garmentsuite.com', sales: '₹1,89,200.00', orders: '88 orders', lastActive: 'Today, 11:30 AM', status: 'Active' },
  { id: 'EMP-015', initials: 'DK', name: 'David K.', role: 'POS Cashier', branch: 'Main Flagship', phone: '+91 98422 01429', email: 'david.k@garmentsuite.com', sales: '₹1,42,100.00', orders: '114 orders', lastActive: 'Today, 10:15 AM', status: 'Active' },
  { id: 'EMP-016', initials: 'AP', name: 'Anjali Patel', role: 'Sales Associate', branch: 'RS Puram Branch', phone: '+91 99887 76655', email: 'anjali.p@garmentsuite.com', sales: '₹1,24,500.00', orders: '76 orders', lastActive: 'Yesterday, 08:50 PM', status: 'Active' },
];

export default function EmployeesPage() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(STAFF[0]);

  const filtered = STAFF.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.role.toLowerCase().includes(query.toLowerCase()) ||
      s.phone.includes(query)
  );

  return (
    <DashboardLayout breadcrumb="Employees / Staff & Role Management">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Employee Management</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Manage staff accounts, roles, access permissions, branch assignments, and sales performance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Role &amp; Permissions Matrix
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Export Staff Data
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            + Add Employee
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Total Team Members</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            28 Active Staff
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">24 Full-time · 4 Part-time</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Account Status</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-success">
            28 / 28 Active
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">0 suspended · 0 pending</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Monthly Sales by Staff</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹14,28,500.00
          </div>
          <div className="tabular-nums mt-1 text-[12px] text-gs-muted">
            Avg ₹51,017 per staff · 842 txns
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Top Sales Performer</div>
          <div className="mt-2 text-[20px] font-bold text-gs-heading">Rohan Sharma</div>
          <div className="tabular-nums mt-1 text-[12px] text-gs-muted">
            ₹2,45,800.00 · 142 invoices
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Staff List */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-8">
          <h2 className="text-[16px] font-semibold text-gs-heading">
            Employee Directory &amp; Staff List
          </h2>
          <div className="mt-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, mobile, role..."
              className="h-[42px] w-full rounded-control border border-gs-border px-3.5 text-[13px] text-gs-heading focus:border-gs-bright focus:outline-none"
            />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gs-border text-[12px] font-semibold uppercase text-gs-muted">
                  <th className="py-2.5">Staff Member</th>
                  <th className="py-2.5">Role</th>
                  <th className="py-2.5">Branch</th>
                  <th className="py-2.5">Contact</th>
                  <th className="py-2.5 text-right">Monthly Sales</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className={`cursor-pointer hover:bg-gs-bg/50 ${
                      selected.id === s.id ? 'bg-gs-primary-light/40' : ''
                    }`}
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gs-primary-light text-[11px] font-bold text-gs-royal">
                          {s.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-gs-heading">{s.name}</div>
                          <div className="tabular-nums text-[11px] text-gs-muted">{s.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="rounded bg-gs-primary-light px-2 py-0.5 text-[11px] font-medium text-gs-royal">
                        {s.role}
                      </span>
                    </td>
                    <td className="py-3">{s.branch}</td>
                    <td className="py-3">
                      <div className="tabular-nums text-gs-heading">{s.phone}</div>
                      <div className="text-[11px] text-gs-muted">{s.email}</div>
                    </td>
                    <td className="tabular-nums py-3 text-right font-semibold text-gs-heading">
                      {s.sales}
                    </td>
                    <td className="py-3">
                      <span className="rounded bg-gs-success-light px-2 py-0.5 text-[11px] font-medium text-gs-success">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Profile Detail & Activity */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">Employee Profile Detail</h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gs-royal text-[15px] font-bold text-white">
                {selected.initials}
              </div>
              <div>
                <div className="text-[15px] font-semibold text-gs-heading">{selected.name}</div>
                <div className="text-[12px] text-gs-body">
                  {selected.role} · {selected.branch}
                </div>
                <div className="tabular-nums text-[11px] text-gs-success">
                  {selected.id} · ● Online
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 border-t border-gs-border pt-3 text-[13px]">
              <div className="tabular-nums text-gs-heading">{selected.phone}</div>
              <div className="text-gs-body">{selected.email}</div>
            </div>

            <div className="mt-4 border-t border-gs-border pt-3">
              <div className="text-[12px] font-semibold text-gs-heading">
                Role &amp; Permissions Quick Summary
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['POS', 'Sales Checkout', 'Returns Processing', 'View Stock'].map((perm) => (
                  <span
                    key={perm}
                    className="rounded bg-gs-bg px-2 py-0.5 text-[11px] font-medium text-gs-body"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-gs-border pt-3">
              <div className="text-[12px] text-gs-muted">MTD Sales Performance</div>
              <div className="tabular-nums mt-1 text-[18px] font-bold text-gs-heading">
                {selected.sales}
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gs-bg">
                <div className="h-full w-[98%] rounded-full bg-gs-royal" />
              </div>
              <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
                Target: ₹2,50,000 (98% achieved)
              </div>
            </div>
          </div>

          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">Activity History (Today)</h2>
            <div className="mt-3 space-y-2.5 text-[12px] text-gs-body">
              <div className="tabular-nums">11:42 AM · Completed Invoice #INV-2026-8942</div>
              <div className="tabular-nums">10:55 AM · Processed Exchange #RET-2026-0312</div>
              <div className="tabular-nums">09:30 AM · Logged in at Main Flagship POS-01</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
