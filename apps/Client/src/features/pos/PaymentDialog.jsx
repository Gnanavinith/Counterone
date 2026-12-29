import React, { useState } from 'react';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Split Payment'];

export default function PaymentDialog({ open, onClose, items, summary, onCompleteSale }) {
  const [method, setMethod] = useState('Cash');
  const [amountReceived, setAmountReceived] = useState(
    summary?.grandTotal ? String(Math.ceil(summary.grandTotal)) : '0'
  );
  const [reference, setReference] = useState('');
  const [printReceipt, setPrintReceipt] = useState(true);
  const [downloadPdf, setDownloadPdf] = useState(true);
  const [shareWhatsapp, setShareWhatsapp] = useState(true);

  if (!open) return null;

  const totalPayable = summary?.grandTotal ?? 0;
  const receivedNum = Number(amountReceived) || 0;
  const balance = +(receivedNum - totalPayable).toFixed(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    onCompleteSale?.({
      method,
      amountReceived: receivedNum,
      balance,
      reference,
      printReceipt,
      downloadPdf,
      shareWhatsapp,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gs-navy/50 p-4">
      <div className="w-full max-w-4xl overflow-hidden rounded-card-lg border border-gs-border bg-gs-surface shadow-popover">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gs-border px-6 py-4">
          <div>
            <h2 className="text-[18px] font-semibold text-gs-heading">Complete Payment</h2>
            <p className="text-[12px] text-gs-muted">
              Invoice: #INV-2026-8942 · Customer: Priya Sharma (+91 98765 43210)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment dialog"
            className="rounded-control p-1.5 text-gs-muted hover:bg-gs-bg hover:text-gs-heading"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
            {/* Left: Invoice Summary */}
            <div className="flex flex-col justify-between rounded-card border border-gs-border bg-gs-bg p-4 md:col-span-5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gs-muted">
                  Invoice Summary
                </div>
                <div className="mt-3 max-h-48 divide-y divide-gs-border overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.key} className="flex justify-between py-2 text-[13px]">
                      <div>
                        <div className="font-medium text-gs-heading">
                          {item.name} ({item.size})
                        </div>
                        <div className="tabular-nums text-[11px] text-gs-muted">
                          {item.qty} × ₹{item.price.toFixed(2)}
                        </div>
                      </div>
                      <div className="tabular-nums font-semibold text-gs-heading">
                        ₹{(item.price * item.qty).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-gs-border pt-3 text-[13px]">
                <div className="flex justify-between text-gs-body">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{(summary?.subtotal ?? 0).toFixed(2)}</span>
                </div>
                <div className="mt-1 flex justify-between text-gs-body">
                  <span>Discount</span>
                  <span className="tabular-nums text-gs-success">
                    −₹{(summary?.discount ?? 0).toFixed(2)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-gs-body">
                  <span>GST (12% CGST + SGST)</span>
                  <span className="tabular-nums">+₹{(summary?.gst ?? 0).toFixed(2)}</span>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-control bg-gs-primary-light px-3 py-2.5">
                  <span className="text-[13px] font-bold text-gs-navy">TOTAL PAYABLE</span>
                  <span className="tabular-nums text-[20px] font-bold text-gs-navy">
                    ₹{totalPayable.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Payment Controls */}
            <div className="space-y-4 md:col-span-7">
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gs-muted">
                  Payment Method
                </div>
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = method === pm;
                    return (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setMethod(pm)}
                        className={`h-10 rounded-control border px-3.5 text-[13px] font-semibold transition-colors ${
                          active
                            ? 'border-gs-royal bg-gs-primary-light text-gs-royal'
                            : 'border-gs-border bg-gs-surface text-gs-heading hover:bg-gs-bg'
                        }`}
                      >
                        {pm}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
                  Amount Received
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(e.target.value)}
                  className="tabular-nums h-[46px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[16px] font-semibold text-gs-heading focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { label: `₹${totalPayable.toFixed(2)} (Exact)`, val: totalPayable },
                    { label: '₹2,000', val: 2000 },
                    { label: '₹3,000', val: 3000 },
                    { label: '₹5,000', val: 5000 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setAmountReceived(String(preset.val))}
                      className="tabular-nums rounded-control border border-gs-border bg-gs-surface px-2.5 py-1 text-[12px] font-medium text-gs-body hover:bg-gs-bg"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Balance */}
              <div
                className={`flex items-center justify-between rounded-control px-3.5 py-2.5 ${
                  balance >= 0 ? 'bg-gs-success-light text-gs-success' : 'bg-gs-danger-light text-gs-danger'
                }`}
              >
                <span className="text-[13px] font-medium">
                  {balance >= 0 ? 'Balance Change to Return' : 'Balance Due'}
                </span>
                <span className="tabular-nums text-[16px] font-bold">
                  ₹{Math.abs(balance).toFixed(2)}
                </span>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-gs-heading">
                  Payment Reference / Transaction ID (Optional)
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Enter transaction ID, UTR or reference number"
                  className="h-[44px] w-full rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none"
                />
              </div>

              <div className="space-y-2 rounded-control border border-gs-border bg-gs-bg p-3 text-[13px] text-gs-heading">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={printReceipt}
                    onChange={(e) => setPrintReceipt(e.target.checked)}
                    className="h-4 w-4 rounded border-gs-border text-gs-royal"
                  />
                  Print Receipt (80mm Thermal)
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={downloadPdf}
                    onChange={(e) => setDownloadPdf(e.target.checked)}
                    className="h-4 w-4 rounded border-gs-border text-gs-royal"
                  />
                  Download Invoice PDF
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={shareWhatsapp}
                    onChange={(e) => setShareWhatsapp(e.target.checked)}
                    className="h-4 w-4 rounded border-gs-border text-gs-royal"
                  />
                  Share on WhatsApp (+91 98765 43210)
                </label>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gs-border bg-gs-bg px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="h-[42px] rounded-control border border-gs-border bg-gs-surface px-4 text-[14px] font-semibold text-gs-heading hover:bg-gs-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-[42px] rounded-control bg-gs-royal px-5 text-[14px] font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Complete Sale &amp; Print [F10]
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
