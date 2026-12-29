import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const PROCUREMENT_ITEMS = [
  { id: '1', name: 'Classic Cotton Polo', sku: 'POLO-NV-02', variants: 'M: 40 · L: 30 · XL: 20 · XXL: 10 (Navy Blue)', qty: 100, cost: 450, gst: '12%', discount: '5%', total: 47880 },
  { id: '2', name: 'Slim Fit Denim Jeans', sku: 'DEN-IND-09', variants: '30: 15 · 32: 25 · 34: 20 · 36: 15 (Indigo Blue)', qty: 75, cost: 720, gst: '12%', discount: '0%', total: 60480 },
  { id: '3', name: 'Linen Casual Shirt', sku: 'LIN-OLV-14', variants: 'S: 10 · M: 20 · L: 15 · XL: 5 (Olive Green)', qty: 50, cost: 580, gst: '12%', discount: '0%', total: 32480 },
];

const RECENT_HISTORY = [
  { id: '#PINV-2026-0581 · Apex Garments', date: '26 Dec 2026', meta: '450 pcs · ₹2,45,000', status: 'Paid' },
  { id: '#PINV-2026-0580 · Tiny Threads Ltd', date: '24 Dec 2026', meta: '210 pcs · ₹98,500', status: 'Paid' },
  { id: '#PO-2026-0418 · Zenith Footwear', date: '20 Dec 2026', meta: '120 pcs · ₹1,42,000', status: 'Partially Paid' },
];

export default function PurchasesPage() {
  const [supplier, setSupplier] = useState('Apex Garments Ltd. (SUP-042)');
  const [invoiceNo, setInvoiceNo] = useState('PINV-2026-0582');
  const [purchaseDate, setPurchaseDate] = useState('2026-12-28');
  const [paymentStatus, setPaymentStatus] = useState('Partially Paid');
  const [amountPaid, setAmountPaid] = useState('60000');

  const totalAmount = 140840;
  const dueBalance = Math.max(0, totalAmount - (Number(amountPaid) || 0));

  return (
    <DashboardLayout breadcrumb="Purchases / Purchase Management">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Purchase Management</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Create purchase orders, receive supplier invoices, and manage purchase history.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Purchase History
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            + New Purchase Order
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            + Record Purchase Invoice
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Total Purchases (MTD)</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">
            ₹18,42,500.00
          </div>
          <div className="mt-1 text-[12px] text-gs-success">14 supplier invoices · +8.4% MoM</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Open Purchase Orders</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">6 Active POs</div>
          <div className="mt-1 text-[12px] text-gs-muted">4 pending delivery · 2 partial</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Pending Payments</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-warning">
            ₹3,21,400.00
          </div>
          <div className="mt-1 text-[12px] text-gs-muted">Due to 3 suppliers</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="text-[12px] font-medium text-gs-body">Items Received MTD</div>
          <div className="tabular-nums mt-2 text-[22px] font-bold text-gs-heading">12,450 pcs</div>
          <div className="mt-1 text-[12px] text-gs-success">100% QA inspected</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">
              Purchase Details &amp; Supplier
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
                  Supplier *
                </label>
                <select
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="h-[44px] w-full rounded-control border border-gs-border bg-gs-surface px-3 text-[13px] text-gs-heading"
                >
                  <option>Apex Garments Ltd. (SUP-042)</option>
                  <option>Tiny Threads Ltd. (SUP-018)</option>
                  <option>Zenith Footwear (SUP-027)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
                  Purchase Invoice No. *
                </label>
                <input
                  type="text"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
                  Purchase Date *
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="tabular-nums h-[44px] w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
                />
              </div>
            </div>
          </div>

          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-gs-heading">
                Product Procurement &amp; Variant Matrix
              </h2>
              <button
                type="button"
                className="h-9 rounded-control bg-gs-royal px-3.5 text-[12px] font-semibold text-white"
              >
                + Add Product
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gs-border text-[12px] font-semibold uppercase text-gs-muted">
                    <th className="py-2.5">Product &amp; SKU</th>
                    <th className="py-2.5">Colour / Size Matrix</th>
                    <th className="py-2.5 text-right">Qty</th>
                    <th className="py-2.5 text-right">Unit Cost</th>
                    <th className="py-2.5 text-right">GST</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
                  {PROCUREMENT_ITEMS.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3">
                        <div className="font-semibold text-gs-heading">{item.name}</div>
                        <div className="tabular-nums text-[11px] text-gs-muted">{item.sku}</div>
                      </td>
                      <td className="py-3 text-[12px]">{item.variants}</td>
                      <td className="tabular-nums py-3 text-right font-semibold text-gs-heading">
                        {item.qty}
                      </td>
                      <td className="tabular-nums py-3 text-right">₹{item.cost.toFixed(2)}</td>
                      <td className="tabular-nums py-3 text-right">{item.gst}</td>
                      <td className="tabular-nums py-3 text-right font-semibold text-gs-heading">
                        ₹{item.total.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">Purchase Summary</h2>
            <div className="mt-4 space-y-2 text-[13px]">
              <div className="flex justify-between text-gs-body">
                <span>Items Total</span>
                <span className="tabular-nums font-medium text-gs-heading">3 items · 225 units</span>
              </div>
              <div className="flex justify-between text-gs-body">
                <span>Gross Subtotal</span>
                <span className="tabular-nums">₹1,28,000.00</span>
              </div>
              <div className="flex justify-between text-gs-body">
                <span>Discount</span>
                <span className="tabular-nums text-gs-success">−₹2,250.00</span>
              </div>
              <div className="flex justify-between text-gs-body">
                <span>GST (CGST 6% + SGST 6%)</span>
                <span className="tabular-nums">₹15,090.00</span>
              </div>

              <div className="mt-2 flex items-center justify-between rounded-control bg-gs-primary-light px-3 py-2.5 text-[15px] font-bold text-gs-navy">
                <span>TOTAL AMOUNT</span>
                <span className="tabular-nums">₹{totalAmount.toLocaleString('en-IN')}.00</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-gs-heading">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="h-[42px] w-full rounded-control border border-gs-border bg-gs-surface px-2.5 text-[13px] text-gs-heading"
                >
                  <option>Paid</option>
                  <option>Partially Paid</option>
                  <option>Unpaid</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-gs-heading">
                  Amount Paid (₹)
                </label>
                <input
                  type="number"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="tabular-nums h-[42px] w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
                />
              </div>
            </div>
            <div className="tabular-nums mt-2 text-[12px] text-gs-muted">
              Due Balance: ₹{dueBalance.toLocaleString('en-IN')}.00
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                className="h-[42px] flex-1 rounded-control border border-gs-border bg-gs-surface text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => console.log('Save purchase:', { supplier, invoiceNo, paymentStatus })}
                className="h-[42px] flex-1 rounded-control bg-gs-royal text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save Purchase
              </button>
            </div>
          </div>

          <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
            <h2 className="text-[16px] font-semibold text-gs-heading">Recent Purchases History</h2>
            <div className="mt-3 divide-y divide-gs-border">
              {RECENT_HISTORY.map((h) => (
                <div key={h.id} className="flex items-center justify-between py-2.5 text-[12px]">
                  <div>
                    <div className="font-semibold text-gs-heading">{h.id}</div>
                    <div className="text-gs-muted">
                      {h.date} · {h.meta}
                    </div>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      h.status === 'Paid'
                        ? 'bg-gs-success-light text-gs-success'
                        : 'bg-gs-warning-light text-gs-warning'
                    }`}
                  >
                    {h.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
