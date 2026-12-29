import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const EXPENSES = [
  { id: '#EXP-2026-1142', date: '28 Dec 2026, 11:20', desc: 'Electricity Bill · Main Showroom', cat: 'Rent & Utilities', amount: 12400, mode: 'Bank Transfer', receipt: 'Receipt_Elec.pdf', status: 'Approved' },
  { id: '#EXP-2026-1141', date: '27 Dec 2026, 15:30', desc: 'Courier & Freight · Supplier Logistics', cat: 'Shipping & Freight', amount: 3200, mode: 'UPI', receipt: 'Courier_Log.png', status: 'Approved' },
  { id: '#EXP-2026-1140', date: '26 Dec 2026, 10:15', desc: 'Custom Store Branding Packaging Bags', cat: 'Store Supplies', amount: 8500, mode: 'Company Card', receipt: 'Bags_Invoice.pdf', status: 'Approved' },
  { id: '#EXP-2026-1139', date: '24 Dec 2026, 17:45', desc: 'Meta Ads · Festive Winter Collection', cat: 'Marketing & Ads', amount: 15000, mode: 'Company Card', receipt: 'Meta_Invoice.pdf', status: 'Approved' },
  { id: '#EXP-2026-1138', date: '22 Dec 2026, 14:20', desc: 'AC Unit Maintenance & Repair', cat: 'Maintenance', amount: 4500, mode: 'Cash', receipt: 'AC_Invoice.jpg', status: 'Approved' },
];

const BREAKDOWN = [
  { name: 'Rent & Utilities', amount: '₹48,500.00', pct: '38.9%', color: 'bg-gs-royal' },
  { name: 'Marketing & Ads', amount: '₹22,400.00', pct: '18.0%', color: 'bg-gs-indigo' },
  { name: 'Store Supplies', amount: '₹18,100.00', pct: '14.5%', color: 'bg-gs-success' },
  { name: 'Shipping & Freight', amount: '₹15,900.00', pct: '12.8%', color: 'bg-gs-bright' },
];

export default function ExpensesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = EXPENSES.filter(
    (e) =>
      (e.desc.toLowerCase().includes(query.toLowerCase()) ||
        e.id.toLowerCase().includes(query.toLowerCase())) &&
      (category === 'All' || e.cat === category)
  );

  return (
    <DashboardLayout breadcrumb="Expenses / Expense Management">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Expense Management</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Track business expenditures, operational costs, utility bills, and download expense reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Expense Reports
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Export CSV
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            + Add Expense
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Total Expenses (YTD)</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹14,25,800.00
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">+5.4% vs last year</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Monthly Expenses (Dec)</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹1,24,500.00
          </div>
          <div className="tabular-nums mt-1 text-[12px] text-gs-muted">
            Target: ₹1,50,000 · 83% utilized
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Daily Expenses (Avg)</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">₹3,850.00</div>
          <div className="tabular-nums mt-1 text-[12px] text-gs-muted">
            Today: ₹4,200.00 · 3 txns
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Top Expense Category</div>
          <div className="mt-2 text-[20px] font-bold text-gs-heading">Rent &amp; Utilities</div>
          <div className="tabular-nums mt-1 text-[12px] text-gs-muted">
            ₹48,500.00 · 38.9% of total
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Expense History */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-8">
          <h2 className="text-[16px] font-semibold text-gs-heading">Expense History &amp; Filter</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by description, ID..."
              className="h-[40px] min-w-[200px] flex-1 rounded-control border border-gs-border px-3 text-[13px] text-gs-heading focus:border-gs-bright focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3 text-[13px] text-gs-heading"
            >
              <option value="All">Category: All Categories</option>
              <option>Rent &amp; Utilities</option>
              <option>Shipping &amp; Freight</option>
              <option>Store Supplies</option>
              <option>Marketing &amp; Ads</option>
              <option>Maintenance</option>
            </select>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gs-border text-[12px] font-semibold uppercase text-gs-muted">
                  <th className="py-2.5">Expense ID</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Description</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5 text-right">Amount</th>
                  <th className="py-2.5">Mode</th>
                  <th className="py-2.5">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td className="tabular-nums py-3 font-medium text-gs-heading">{e.id}</td>
                    <td className="tabular-nums py-3 text-gs-muted">{e.date}</td>
                    <td className="py-3 font-medium text-gs-heading">{e.desc}</td>
                    <td className="py-3">
                      <span className="rounded bg-gs-primary-light px-2 py-0.5 text-[11px] font-medium text-gs-royal">
                        {e.cat}
                      </span>
                    </td>
                    <td className="tabular-nums py-3 text-right font-semibold text-gs-heading">
                      ₹{e.amount.toLocaleString('en-IN')}.00
                    </td>
                    <td className="py-3">{e.mode}</td>
                    <td className="py-3 text-[12px] font-medium text-gs-bright">{e.receipt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Category Breakdown & Reports */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">
              Expense by Category Breakdown
            </h2>
            <div className="mt-4 space-y-3">
              {BREAKDOWN.map((b) => (
                <div key={b.name} className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${b.color}`} />
                    <span className="text-gs-body">{b.name}</span>
                  </div>
                  <div className="tabular-nums">
                    <span className="font-semibold text-gs-heading">{b.amount}</span>{' '}
                    <span className="text-[11px] text-gs-muted">{b.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">
              Recent Reports &amp; Analytics
            </h2>
            <div className="mt-3 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-gs-heading">Monthly Expense Report · Dec 2026</span>
                <span className="text-gs-bright font-medium">PDF</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gs-heading">Q3 Operational Expenses Audit</span>
                <span className="text-gs-bright font-medium">PDF</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gs-heading">Category-wise Spending Breakdown</span>
                <span className="text-gs-bright font-medium">XLSX</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
