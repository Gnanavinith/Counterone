import React from 'react';

const LOW_STOCK_ALERTS = [
  { item: 'Classic Linen Shirt (M, L)', qty: '4 left', tone: 'warning' },
  { item: 'Kids Denim Jacket (6-7Y)', qty: '2 left', tone: 'warning' },
  { item: 'Leather Loafers Brown (42)', qty: '0 left (Out of Stock)', tone: 'danger' },
];

const RECENT_ACTIVITIES = [
  { text: "Staff 'Rohan S.' created invoice #8941", time: '3 mins ago' },
  { text: "Stock received: 150 units Men's Polos", time: '24 mins ago' },
  { text: 'Return processed: #INV-2024-8712', time: '1 hr ago' },
];

export default function LowStockList() {
  return (
    <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card">
      <h2 className="text-[16px] font-semibold text-gs-heading">Operational Alerts &amp; Activity</h2>

      <div className="mt-4">
        <div className="text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
          Low-Stock Alerts (3 items)
        </div>
        <ul className="mt-2.5 space-y-2">
          {LOW_STOCK_ALERTS.map((alert) => (
            <li key={alert.item} className="flex items-center justify-between text-[13px]">
              <span className="text-gs-heading">{alert.item}</span>
              <span
                className={`tabular-nums font-medium ${
                  alert.tone === 'danger' ? 'text-gs-danger' : 'text-gs-warning'
                }`}
              >
                {alert.qty}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-gs-border pt-4">
        <div className="text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
          Recent Activity
        </div>
        <ul className="mt-2.5 space-y-2">
          {RECENT_ACTIVITIES.map((act) => (
            <li key={act.text} className="flex items-center justify-between gap-2 text-[13px]">
              <span className="truncate text-gs-body">{act.text}</span>
              <span className="shrink-0 text-[12px] text-gs-muted">{act.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
