import React, { useState } from 'react';

const PAYMENT_MODES = ['Cash', 'Card', 'UPI / QR', 'Store Credit'];

export default function Cart({ items, onRemoveItem, onClearCart, onHoldInvoice, onCheckout }) {
  const [customer, setCustomer] = useState('Priya Sharma · +91 98765 43210');
  const [paymentMode, setPaymentMode] = useState('UPI / QR');
  const [discountPct] = useState(5);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = +(subtotal * (discountPct / 100)).toFixed(2);
  const taxable = subtotal - discount;
  const gst = +(taxable * 0.12).toFixed(2);
  const grandTotal = +(taxable + gst).toFixed(2);

  return (
    <div className="flex h-full flex-col justify-between rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
      <div>
        {/* Customer Selector */}
        <div className="flex gap-2">
          <select
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            className="h-[42px] flex-1 rounded-control border border-gs-border bg-gs-surface px-3 text-[13px] font-medium text-gs-heading focus:border-gs-bright focus:outline-none"
          >
            <option>Priya Sharma · +91 98765 43210</option>
            <option>Walk-in Customer</option>
            <option>David Miller · +91 98422 11223</option>
          </select>
          <button
            type="button"
            className="h-[42px] shrink-0 rounded-control border border-gs-border bg-gs-surface px-3 text-[12px] font-semibold text-gs-royal hover:bg-gs-primary-light"
          >
            + Add New
          </button>
        </div>

        {/* Cart Items */}
        <div className="mt-4 max-h-60 divide-y divide-gs-border overflow-y-auto">
          {items.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-gs-muted">
              Cart is empty. Select a product to add.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2.5">
                <div className="min-w-0 flex-1 pr-2">
                  <div className="truncate text-[13px] font-semibold text-gs-heading">
                    {item.name}
                  </div>
                  <div className="tabular-nums text-[11px] text-gs-muted">
                    Size: {item.size} · {item.qty} × ₹{item.price.toFixed(2)}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums text-[13px] font-semibold text-gs-heading">
                    ₹{(item.price * item.qty).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.key)}
                    aria-label="Remove item"
                    className="text-[12px] font-semibold text-gs-muted hover:text-gs-danger"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Billing Summary & Actions */}
      <div className="mt-4 border-t border-gs-border pt-4">
        <div className="space-y-1.5 text-[13px]">
          <div className="flex justify-between text-gs-body">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-gs-heading">₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gs-body">
            <span>Discount ({discountPct}% Loyalty)</span>
            <span className="tabular-nums font-medium text-gs-success">
              −₹{discount.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-gs-body">
            <span>GST (12% CGST + SGST)</span>
            <span className="tabular-nums font-medium text-gs-heading">₹{gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-gs-border pt-2 text-[16px] font-bold text-gs-heading">
            <span>GRAND TOTAL</span>
            <span className="tabular-nums">₹{grandTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAYMENT_MODES.map((mode) => {
            const active = paymentMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setPaymentMode(mode)}
                className={`h-9 rounded-control border text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-gs-royal bg-gs-royal text-white'
                    : 'border-gs-border bg-gs-surface text-gs-heading hover:bg-gs-bg'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onHoldInvoice}
            className="h-[40px] rounded-control border border-gs-border bg-gs-surface text-[13px] font-semibold text-gs-heading hover:bg-gs-bg"
          >
            Hold Invoice [F9]
          </button>
          <button
            type="button"
            onClick={onClearCart}
            className="h-[40px] rounded-control border border-gs-danger/30 bg-gs-danger-light text-[13px] font-semibold text-gs-danger hover:bg-gs-danger/10"
          >
            Clear Cart
          </button>
        </div>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={() => onCheckout({ grandTotal, paymentMode })}
          className="mt-2.5 h-[44px] w-full rounded-control bg-gs-royal text-[14px] font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
        >
          Proceed to Payment (₹{grandTotal.toFixed(2)}) [F10] →
        </button>
      </div>
    </div>
  );
}
