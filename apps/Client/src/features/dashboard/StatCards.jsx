import React from 'react';

const STATS = [
  {
    label: "Today's Sales",
    value: '₹1,48,200.00',
    badge: '+12.4%',
    badgeTone: 'success',
    meta: '128 orders',
  },
  {
    label: 'Total Revenue (MTD)',
    value: '₹41,29,500.00',
    badge: '+8.2%',
    badgeTone: 'success',
    meta: '',
  },
  {
    label: 'Total Profit (MTD)',
    value: '₹16,51,800.00',
    badge: '+6.5%',
    badgeTone: 'success',
    meta: '40% margin',
  },
  {
    label: 'Total Invoices',
    value: '1,248',
    badge: '+4.1%',
    badgeTone: 'success',
    meta: '98.4% paid',
  },
  {
    label: 'Outstanding Payments',
    value: '₹84,500.00',
    badge: '12 overdue',
    badgeTone: 'warning',
    meta: '',
  },
  {
    label: 'Total Inventory Value',
    value: '₹1,84,02,000.00',
    badge: null,
    badgeTone: 'neutral',
    meta: '42,500 units · 48 categories',
  },
];

const BADGE_STYLES = {
  success: 'bg-gs-success-light text-gs-success',
  warning: 'bg-gs-warning-light text-gs-warning',
  neutral: 'bg-gs-bg text-gs-body',
};

export default function StatCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card"
        >
          <div className="text-[12px] font-medium text-gs-body">{stat.label}</div>
          <div className="tabular-nums mt-2 text-[20px] font-bold leading-tight text-gs-heading">
            {stat.value}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            {stat.badge && (
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${BADGE_STYLES[stat.badgeTone]}`}
              >
                {stat.badge}
              </span>
            )}
            {stat.meta && <span className="text-[11px] text-gs-muted">{stat.meta}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
