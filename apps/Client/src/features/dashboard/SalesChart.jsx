import React from 'react';

const CATEGORY_REVENUE = [
  { name: "Men's Apparel", pct: 42, color: 'bg-gs-navy' },
  { name: "Women's Wear", pct: 31, color: 'bg-gs-royal' },
  { name: "Kids' Clothing", pct: 14, color: 'bg-gs-bright' },
  { name: 'Footwear', pct: 8, color: 'bg-gs-indigo' },
  { name: 'Accessories', pct: 5, color: 'bg-gs-muted' },
];

const PAYMENT_METHODS = [
  { label: 'UPI / QR', pct: 48 },
  { label: 'Credit/Debit Card', pct: 32 },
  { label: 'Cash', pct: 15 },
  { label: 'Store Credit', pct: 5 },
];

export default function SalesChart() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Sales Performance Line Chart */}
      <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-gs-heading">Sales Performance</h2>
          <span className="rounded-md bg-gs-primary-light px-2.5 py-1 text-[12px] font-medium text-gs-royal tabular-nums">
            Peak: ₹24,500
          </span>
        </div>

        <div className="mt-4">
          <svg viewBox="0 0 520 180" className="h-44 w-full" fill="none">
            <line x1="0" y1="30" x2="520" y2="30" stroke="#E5E7EB" strokeDasharray="4 4" />
            <line x1="0" y1="80" x2="520" y2="80" stroke="#E5E7EB" strokeDasharray="4 4" />
            <line x1="0" y1="130" x2="520" y2="130" stroke="#E5E7EB" strokeDasharray="4 4" />
            <path
              d="M10 145 Q 70 120, 130 125 T 250 95 T 370 75 T 510 40"
              stroke="#818CF8"
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M10 155 Q 70 135, 130 110 T 250 115 T 370 60 T 510 30"
              stroke="#2563EB"
              strokeWidth="2.5"
              fill="none"
            />
            <circle cx="370" cy="60" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
          <div className="mt-2 flex items-center justify-center gap-6 text-[12px] text-gs-body">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gs-royal" />
              Current Period
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gs-indigo" />
              Previous Period
            </span>
          </div>
        </div>
      </div>

      {/* Revenue by Category */}
      <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-3">
        <h2 className="text-[16px] font-semibold text-gs-heading">Revenue by Category</h2>
        <div className="mt-5 space-y-3">
          {CATEGORY_REVENUE.map((cat) => (
            <div key={cat.name} className="flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                <span className="text-gs-body">{cat.name}</span>
              </div>
              <span className="tabular-nums font-semibold text-gs-heading">{cat.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-3">
        <h2 className="text-[16px] font-semibold text-gs-heading">Payment Methods</h2>
        <div className="mt-5 space-y-3.5">
          {PAYMENT_METHODS.map((pm) => (
            <div key={pm.label}>
              <div className="mb-1 flex items-center justify-between text-[13px]">
                <span className="text-gs-body">{pm.label}</span>
                <span className="tabular-nums font-semibold text-gs-heading">{pm.pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gs-bg">
                <div
                  className="h-full rounded-full bg-gs-royal"
                  style={{ width: `${pm.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
