import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const INITIAL_OFFERS = [
  { id: '1', name: 'Festive Season Sale', code: 'FESTIVE25', type: '25% Percentage', target: 'Store-wide', min: '₹1,000', dates: '15 Dec – 15 Jan 2027', redeemed: '4,210 / 5,000', status: 'Active', enabled: true },
  { id: '2', name: 'Buy 1 Get 1 Free · Polos', code: 'BOGO-POLO', type: 'Buy 1 Get 1 (BOGO)', target: 'Category: Polo T-Shirts', min: '2 items', dates: '01 Dec – 31 Dec 2026', redeemed: '1,850 uses', status: 'Active', enabled: true },
  { id: '3', name: 'End of Season Clearance', code: 'FLAT500', type: '₹500 Fixed', target: 'Store-wide', min: '₹2,500', dates: '20 Dec – 10 Jan 2027', redeemed: '820 uses', status: 'Active', enabled: true },
  { id: '4', name: 'Winter Jackets Early Bird', code: 'WINTER20', type: '₹200 Fixed', target: 'Category: Winterwear', min: '₹1,200', dates: '05 Jan – 30 Jan 2027', redeemed: '0 / 1,000', status: 'Upcoming', enabled: false },
  { id: '5', name: 'Summer Clearance', code: 'FLASH40', type: '40% Percentage', target: 'Category: Summer Apparel', min: '₹800', dates: '12 Jul – 14 Jul 2026', redeemed: '2,150 / 2,150', status: 'Expired', enabled: false },
];

export default function OffersPage() {
  const [offers, setOffers] = useState(INITIAL_OFFERS);
  const [tab, setTab] = useState('All');
  const [offerType, setOfferType] = useState('Percentage %');
  const [offerName, setOfferName] = useState('Winter Fest Promo');
  const [couponCode, setCouponCode] = useState('WINTER2026');
  const [discountVal, setDiscountVal] = useState('20');

  const filtered = offers.filter((o) => tab === 'All' || o.status === tab);

  const toggleOffer = (id) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, enabled: !o.enabled } : o))
    );
  };

  return (
    <DashboardLayout breadcrumb="Offers & Promotions / Offers & Discounts">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-gs-heading">Offers &amp; Discounts</h1>
          <p className="mt-1 text-[14px] text-gs-body">
            Create and manage coupon codes, percentage &amp; fixed discounts, BOGO deals, and category offers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Promo Analytics
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Export Promos
          </button>
          <button
            type="button"
            className="h-[40px] rounded-control bg-gs-royal px-4 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
          >
            + Create New Offer
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">12 Active</div>
          <div className="mt-1 text-[12px] text-gs-body">Active Offers</div>
          <div className="mt-1 text-[11px] text-gs-muted">6 store-wide · 4 coupon · 2 category</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">4 Scheduled</div>
          <div className="mt-1 text-[12px] text-gs-body">Upcoming Offers</div>
          <div className="mt-1 text-[11px] text-gs-muted">Starts Jan 1 · New Year Sale</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">38 Expired</div>
          <div className="mt-1 text-[12px] text-gs-body">Expired Offers</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">Total redeemed: 14,280 times</div>
        </div>
        <div className="rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
          <div className="tabular-nums text-[22px] font-bold text-gs-heading">2,840 Uses</div>
          <div className="mt-1 text-[12px] text-gs-body">Redemptions (This Month)</div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            Total discount given: ₹1,84,200.00
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Registry */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-8">
          <h2 className="text-[16px] font-semibold text-gs-heading">
            Offers &amp; Discounts Registry
          </h2>
          <div className="mt-3 flex gap-4 border-b border-gs-border">
            {['All', 'Active', 'Upcoming', 'Expired'].map((t) => (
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

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gs-border text-[12px] font-semibold uppercase text-gs-muted">
                  <th className="py-2.5">Offer Name &amp; Code</th>
                  <th className="py-2.5">Discount Type</th>
                  <th className="py-2.5">Applies To</th>
                  <th className="py-2.5">Min. Purchase</th>
                  <th className="py-2.5">Validity</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3">
                      <div className="font-semibold text-gs-heading">{o.name}</div>
                      <div className="tabular-nums text-[11px] font-medium text-gs-bright">
                        {o.code}
                      </div>
                    </td>
                    <td className="py-3">{o.type}</td>
                    <td className="py-3">{o.target}</td>
                    <td className="tabular-nums py-3">{o.min}</td>
                    <td className="tabular-nums py-3 text-[12px] text-gs-muted">{o.dates}</td>
                    <td className="py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                          o.status === 'Active'
                            ? 'bg-gs-success-light text-gs-success'
                            : o.status === 'Upcoming'
                              ? 'bg-gs-warning-light text-gs-warning'
                              : 'bg-gs-bg text-gs-muted'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleOffer(o.id)}
                        className={`h-6 w-11 rounded-full p-0.5 transition-colors ${
                          o.enabled ? 'bg-gs-royal' : 'bg-gs-border'
                        }`}
                      >
                        <div
                          className={`h-5 w-5 rounded-full bg-white transition-transform ${
                            o.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick Coupon Code Creator */}
        <div className="rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-4">
          <h2 className="text-[16px] font-semibold text-gs-heading">Quick Coupon Code Creator</h2>
          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-gs-heading">
                Offer Name *
              </label>
              <input
                type="text"
                value={offerName}
                onChange={(e) => setOfferName(e.target.value)}
                className="h-[42px] w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <label className="text-[12px] font-medium text-gs-heading">Coupon Code *</label>
                <button
                  type="button"
                  onClick={() => setCouponCode('SAVE20NOW')}
                  className="text-[11px] font-medium text-gs-bright hover:underline"
                >
                  [Auto-Generate]
                </button>
              </div>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="h-[42px] w-full rounded-control border border-gs-border px-3 text-[13px] font-semibold text-gs-heading"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-gs-heading">
                Offer Type *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Percentage %', 'Fixed ₹', 'BOGO'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOfferType(t)}
                    className={`h-9 rounded-control border text-[12px] font-semibold ${
                      offerType === t
                        ? 'border-gs-royal bg-gs-primary-light text-gs-royal'
                        : 'border-gs-border bg-gs-surface text-gs-body'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-gs-heading">
                Discount Value
              </label>
              <input
                type="number"
                value={discountVal}
                onChange={(e) => setDiscountVal(e.target.value)}
                className="tabular-nums h-[42px] w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
              />
            </div>

            <button
              type="button"
              onClick={() => console.log('Create offer:', { offerName, couponCode, offerType, discountVal })}
              className="mt-2 h-[42px] w-full rounded-control bg-gs-royal text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Create &amp; Activate Offer
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
