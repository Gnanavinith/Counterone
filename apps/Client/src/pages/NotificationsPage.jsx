import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const INITIAL_NOTIFS = [
  { id: '1', title: 'Low-Stock Alert: Floral Summer Dress (Coral Red)', desc: 'Size M and L have only 2 pcs left at Main Flagship. Reorder recommended.', time: '2 mins ago', tag: 'Low Stock', tone: 'warning', action: 'Restock Now', unread: true },
  { id: '2', title: 'New Sale Completed: #INV-2026-8942', desc: 'Priya Sharma purchased 4 items for ₹2,280.00 at Main Flagship POS-01.', time: '12 mins ago', tag: 'New Sales', tone: 'success', action: 'View Invoice', unread: true },
  { id: '3', title: 'Payment Received: ₹15,500.00', desc: 'UPI payment received from RS Puram corporate order.', time: '28 mins ago', tag: 'Payment Received', tone: 'success', action: 'View Transaction', unread: true },
  { id: '4', title: 'Pending Payment Overdue: Zenith Footwear Co.', desc: 'Invoice #PINV-2026-0418 (₹1,97,400.00) is 5 days past due date.', time: '1 hour ago', tag: 'Pending Payments', tone: 'danger', action: 'Send Reminder', unread: true },
  { id: '5', title: 'Purchase Order Received: #PO-2026-0894', desc: 'Apex Garments Ltd. delivered 450 pcs to Warehouse A.', time: '3 hours ago', tag: 'Purchase Updates', tone: 'info', action: 'View GRN', unread: false },
  { id: '6', title: 'Return & Exchange Processed: #RET-2026-0312', desc: 'Classic Cotton Polo Shirt (M → L) swapped by Rohan S.', time: '4 hours ago', tag: 'Returns', tone: 'warning', action: 'View Exchange', unread: false },
  { id: '7', title: 'Sync Alert: Branch Terminal Offline & Reconnected', desc: 'Gandhipuram POS-02 synced 14 offline invoices successfully.', time: '5 hours ago', tag: 'Sync Alerts', tone: 'neutral', action: 'View Sync Log', unread: false },
];

const PREF_ITEMS = [
  'Low-stock alerts (Push + Email)',
  'New sales notifications',
  'Payment received alerts',
  'Pending payment reminders',
  'Purchase order updates',
  'Returns & exchanges',
  'POS offline & sync alerts',
];

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const [tab, setTab] = useState('All');
  const [prefs, setPrefs] = useState(
    Object.fromEntries(PREF_ITEMS.map((p, i) => [p, i !== 5]))
  );

  const markAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markOneRead = (id) => {
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const filtered = notifs.filter((n) => {
    if (tab === 'Unread') return n.unread;
    if (tab === 'Low Stock') return n.tag === 'Low Stock';
    if (tab === 'Sales & Payments')
      return ['New Sales', 'Payment Received', 'Pending Payments'].includes(n.tag);
    if (tab === 'Purchases & Returns')
      return ['Purchase Updates', 'Returns'].includes(n.tag);
    if (tab === 'Sync Alerts') return n.tag === 'Sync Alerts';
    return true;
  });

  return (
    <DashboardLayout breadcrumb="Notifications / Notification Centre">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Notifications</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Stay updated on low-stock alerts, sales, payments, purchases, returns, and system sync status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={markAllRead}
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            ✓ Mark All as Read
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Notification Preferences
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Notification Centre */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-8">
          <h2 className="text-[16px] font-semibold text-gs-heading">Notification Centre</h2>
          <div className="mt-3 flex flex-wrap gap-4 border-b border-gs-border">
            {[
              'All',
              'Unread',
              'Low Stock',
              'Sales & Payments',
              'Purchases & Returns',
              'Sync Alerts',
            ].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`pb-2.5 text-[13px] font-semibold ${
                  tab === t
                    ? 'border-b-2 border-gs-royal text-gs-royal'
                    : 'text-gs-muted hover:text-gs-heading'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-4 divide-y divide-gs-border">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`flex flex-wrap items-start justify-between gap-3 py-3.5 ${
                  n.unread ? 'bg-gs-primary-light/30 px-2 rounded-control' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {n.unread && <span className="h-2 w-2 rounded-full bg-gs-royal" />}
                    <span className="text-[14px] font-semibold text-gs-heading">{n.title}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-gs-body">{n.desc}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-gs-muted">
                    <span>{n.time}</span>
                    <span>·</span>
                    <span className="font-medium text-gs-heading">{n.tag}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[12px]">
                  <button type="button" className="font-semibold text-gs-bright hover:underline">
                    {n.action}
                  </button>
                  {n.unread && (
                    <button
                      type="button"
                      onClick={() => markOneRead(n.id)}
                      className="text-gs-muted hover:text-gs-heading"
                    >
                      ✓ Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Preferences */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-4">
          <h2 className="text-[16px] font-semibold text-gs-heading">Notification Preferences</h2>
          <p className="mt-1 text-[12px] text-gs-muted">Manage alert channels and triggers.</p>

          <div className="mt-4 space-y-3.5">
            {PREF_ITEMS.map((label) => {
              const enabled = prefs[label];
              return (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-gs-heading">{label}</span>
                  <button
                    type="button"
                    onClick={() => setPrefs((prev) => ({ ...prev, [label]: !prev[label] }))}
                    className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${
                      enabled ? 'bg-gs-royal' : 'bg-gs-border'
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => console.log('Save notification preferences:', prefs)}
            className="mt-5 h-[42px] w-full rounded-control bg-gs-royal text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
