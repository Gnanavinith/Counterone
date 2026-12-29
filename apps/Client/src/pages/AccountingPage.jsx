import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const LEDGER_ROWS = [
  { id: '#INV-2026-8942', date: '28 Dec, 15:42', party: 'Priya Sharma', gstin: '33AABCA1234F1Z5', type: 'Sales (Outward)', taxable: '₹2,035.71', cgst: '₹122.14', sgst: '₹122.14', igst: '₹0.00', tax: '₹244.28', net: '₹2,280.00', status: 'Collected' },
  { id: '#PINV-2026-0582', date: '28 Dec, 11:20', party: 'Apex Garments', gstin: '33XYZPA4567K2Z8', type: 'Purchase (Inward)', taxable: '₹1,25,750.00', cgst: '₹7,545.00', sgst: '₹7,545.00', igst: '₹0.00', tax: '₹15,090.00', net: '₹1,40,840.00', status: 'ITC Claimed' },
  { id: '#CRN-2026-0042', date: '27 Dec, 14:15', party: 'Rohan Sen', gstin: '33AABCA1234F1Z5', type: 'Credit Note (Return)', taxable: '₹802.68', cgst: '₹48.16', sgst: '₹48.16', igst: '₹0.00', tax: '₹96.32', net: '₹899.00', status: 'Adjusted' },
  { id: '#DBN-2026-0018', date: '26 Dec, 16:30', party: 'Tiny Threads', gstin: '27BBBCD5678G1Z2', type: 'Debit Note (Rate Diff)', taxable: '₹1,500.00', cgst: '₹90.00', sgst: '₹90.00', igst: '₹0.00', tax: '₹180.00', net: '₹1,680.00', status: 'Claimed' },
];

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState('Sales Ledger');

  return (
    <DashboardLayout breadcrumb="Accounting / Tax & GST Ledger Management">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Accounting &amp; GST</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Manage CGST, SGST, IGST calculations, tax ledgers, input tax credit (ITC), and credit/debit notes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            GSTR-1 / GSTR-3B Filings
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Download GST Report
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            File Tax Return
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">₹2,14,800.00</div>
          <div className="mt-1 text-[12px] text-gs-body">Net GST Payable (Output - Input)</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            Output: ₹3,84,200 · ITC: ₹1,69,400
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">₹34,28,500.00</div>
          <div className="mt-1 text-[12px] text-gs-body">Taxable Sales (Gross Output)</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            GST Liability: ₹3,84,200 · 5%, 12%, 18%
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">₹15,41,200.00</div>
          <div className="mt-1 text-[12px] text-gs-body">Taxable Purchases (Input)</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            Input Tax Credit (ITC): ₹1,69,400.00
          </div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">₹84,500.00</div>
          <div className="mt-1 text-[12px] text-gs-body">Outstanding Accounts</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            Receivables: ₹1,12,400 · Payables: ₹27,900
          </div>
        </div>
      </div>

      {/* GST Component Breakdown */}
      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { title: 'CGST (Central GST)', out: '₹1,62,100.00', itc: '₹78,200.00', net: '₹83,900.00' },
          { title: 'SGST (State GST)', out: '₹1,62,100.00', itc: '₹78,200.00', net: '₹83,900.00' },
          { title: 'IGST (Integrated GST)', out: '₹60,000.00', itc: '₹13,000.00', net: '₹47,000.00' },
        ].map((g) => (
          <div
            key={g.title}
            className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card"
          >
            <div className="text-[13px] font-semibold text-gs-heading">{g.title}</div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
              <div>
                <div className="text-gs-muted">Output</div>
                <div className="tabular-nums font-semibold text-gs-heading">{g.out}</div>
              </div>
              <div>
                <div className="text-gs-muted">Input Credit</div>
                <div className="tabular-nums font-semibold text-gs-heading">{g.itc}</div>
              </div>
              <div>
                <div className="text-gs-muted">Net Payable</div>
                <div className="tabular-nums font-bold text-gs-royal">{g.net}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Ledgers */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-8">
          <h2 className="text-[16px] font-semibold text-gs-heading">
            Accounting Ledgers &amp; Notes Registry
          </h2>
          <div className="mt-3 flex flex-wrap gap-4 border-b border-gs-border">
            {[
              'Sales Ledger',
              'Purchase Ledger',
              'Payment Ledger',
              'Credit Notes (14)',
              'Debit Notes (6)',
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-2.5 text-[13px] font-semibold ${
                  activeTab === tab
                    ? 'border-b-2 border-gs-royal text-gs-royal'
                    : 'text-gs-muted hover:text-gs-heading'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gs-border text-[12px] font-semibold uppercase text-gs-muted">
                  <th className="py-2.5">Date &amp; Trans ID</th>
                  <th className="py-2.5">Party &amp; GSTIN</th>
                  <th className="py-2.5">Type</th>
                  <th className="py-2.5 text-right">Taxable</th>
                  <th className="py-2.5 text-right">CGST</th>
                  <th className="py-2.5 text-right">SGST</th>
                  <th className="py-2.5 text-right">Total Tax</th>
                  <th className="py-2.5 text-right">Net Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
                {LEDGER_ROWS.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3">
                      <div className="tabular-nums text-[11px] text-gs-muted">{r.date}</div>
                      <div className="tabular-nums font-medium text-gs-bright">{r.id}</div>
                    </td>
                    <td className="py-3">
                      <div className="font-semibold text-gs-heading">{r.party}</div>
                      <div className="tabular-nums text-[11px] text-gs-muted">{r.gstin}</div>
                    </td>
                    <td className="py-3">{r.type}</td>
                    <td className="tabular-nums py-3 text-right">{r.taxable}</td>
                    <td className="tabular-nums py-3 text-right">{r.cgst}</td>
                    <td className="tabular-nums py-3 text-right">{r.sgst}</td>
                    <td className="tabular-nums py-3 text-right">{r.tax}</td>
                    <td className="tabular-nums py-3 text-right font-semibold text-gs-heading">
                      {r.net}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Reconciliation & Quick Actions */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">
              Tax Reconciliation &amp; Outstanding
            </h2>
            <div className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-gs-body">Customer Receivables</span>
                <span className="tabular-nums font-semibold text-gs-heading">₹1,12,400.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gs-body">Supplier Payables</span>
                <span className="tabular-nums font-semibold text-gs-heading">₹27,900.00</span>
              </div>
              <div className="flex justify-between border-t border-gs-border pt-2.5">
                <span className="font-semibold text-gs-heading">Net Outstanding</span>
                <span className="tabular-nums font-bold text-gs-heading">₹84,500.00 Dr</span>
              </div>
            </div>
            <div className="mt-4 rounded-control bg-gs-warning-light p-3 text-[12px] text-gs-warning">
              ⚠ Pending GST Reconciliation: 2 invoices mismatch in GSTR-2B
            </div>
          </div>

          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">GST Quick Actions</h2>
            <div className="mt-3 space-y-2">
              {[
                'Generate Credit Note (Refund)',
                'Generate Debit Note (Vendor)',
                'ITC Ledger Reconciliation (GSTR-2B)',
                'e-Way Bill Integration',
              ].map((act) => (
                <button
                  key={act}
                  type="button"
                  className="w-full rounded-control border border-gs-border bg-gs-surface px-3 py-2 text-left text-[13px] font-medium text-gs-heading hover:bg-gs-bg"
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
