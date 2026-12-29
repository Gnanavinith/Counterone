import React, { useState } from 'react';

export default function InvoiceTemplate() {
  const [format, setFormat] = useState('A4 Standard Invoice');
  const [logoPos, setLogoPos] = useState('Left');
  const [docTitle, setDocTitle] = useState('TAX INVOICE');
  const [subtitle, setSubtitle] = useState('Premium Apparel & Lifestyle');
  const [showGstSplit, setShowGstSplit] = useState(true);
  const [footerGreeting, setFooterGreeting] = useState('Thank you for shopping with Garment Suite!');
  const [terms, setTerms] = useState(
    '1. Goods once sold can be exchanged within 7 days with intact tags and original invoice.\n2. No refunds. Subject to local jurisdiction.'
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Template Configuration */}
      <div className="space-y-4 rounded-card border border-gs-border bg-gs-surface p-5 shadow-card lg:col-span-5">
        <h2 className="text-[16px] font-semibold text-gs-heading">Template Configuration</h2>

        <div>
          <div className="mb-1.5 text-[12px] font-medium text-gs-heading">Template Format</div>
          <div className="grid grid-cols-2 gap-2">
            {['A4 Standard Invoice', '80mm Thermal Receipt'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`h-9 rounded-control border text-[12px] font-semibold ${
                  format === f
                    ? 'border-gs-royal bg-gs-primary-light text-gs-royal'
                    : 'border-gs-border bg-gs-surface text-gs-body'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[12px] font-medium text-gs-heading">Logo Position</div>
          <div className="grid grid-cols-4 gap-1.5">
            {['Left', 'Center', 'Right', 'Hide'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setLogoPos(pos)}
                className={`h-8 rounded-control border text-[12px] font-medium ${
                  logoPos === pos
                    ? 'border-gs-royal bg-gs-primary-light text-gs-royal'
                    : 'border-gs-border bg-gs-surface text-gs-body'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-gs-heading">
              Document Title
            </label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="h-10 w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-gs-heading">
              Subtitle / Tagline
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="h-10 w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-gs-heading">
          <input
            type="checkbox"
            checked={showGstSplit}
            onChange={(e) => setShowGstSplit(e.target.checked)}
            className="h-4 w-4 rounded border-gs-border text-gs-royal"
          />
          Show CGST / SGST / IGST Split Breakdown
        </label>

        <div>
          <label className="mb-1 block text-[12px] font-medium text-gs-heading">
            Footer Greeting
          </label>
          <input
            type="text"
            value={footerGreeting}
            onChange={(e) => setFooterGreeting(e.target.value)}
            className="h-10 w-full rounded-control border border-gs-border px-3 text-[13px] text-gs-heading"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12px] font-medium text-gs-heading">
            Terms &amp; Conditions
          </label>
          <textarea
            rows={3}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className="w-full rounded-control border border-gs-border p-2.5 text-[12px] text-gs-heading"
          />
        </div>

        <button
          type="button"
          onClick={() => console.log('Save template:', { format, logoPos, docTitle })}
          className="h-[42px] w-full rounded-control bg-gs-royal text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
        >
          ✓ Save Template
        </button>
      </div>

      {/* Right: Live Print Preview Canvas */}
      <div className="rounded-card border border-gs-border bg-gs-bg p-5 shadow-card lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
            Live Print Preview Canvas · {format}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="h-8 rounded-control border border-gs-border bg-gs-surface px-3 text-[12px] font-semibold text-gs-heading"
            >
              Download PDF
            </button>
            <button
              type="button"
              className="h-8 rounded-control bg-gs-royal px-3 text-[12px] font-semibold text-white"
            >
              Print
            </button>
          </div>
        </div>

        {format === 'A4 Standard Invoice' ? (
          <div className="mx-auto max-w-xl rounded-card-sm border border-gs-border bg-gs-surface p-6 shadow-card">
            <div
              className={`flex items-start justify-between border-b border-gs-border pb-4 ${
                logoPos === 'Center'
                  ? 'flex-col items-center text-center gap-2'
                  : logoPos === 'Right'
                    ? 'flex-row-reverse'
                    : ''
              }`}
            >
              {logoPos !== 'Hide' && (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-control bg-gs-navy text-[12px] font-bold text-white">
                    GS
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-gs-navy">GARMENT SUITE</div>
                    <div className="text-[11px] text-gs-muted">{subtitle}</div>
                  </div>
                </div>
              )}
              <div className={logoPos === 'Center' ? 'text-center' : 'text-right'}>
                <div className="text-[16px] font-bold text-gs-heading">{docTitle}</div>
                <div className="tabular-nums text-[11px] text-gs-muted">
                  Invoice No: #INV-2026-8942
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-gs-border text-gs-muted">
                    <th className="py-1.5">Item</th>
                    <th className="py-1.5 text-right">Qty</th>
                    <th className="py-1.5 text-right">Rate</th>
                    <th className="py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gs-border">
                  <tr>
                    <td className="py-2 font-medium text-gs-heading">Classic Cotton Polo (M)</td>
                    <td className="tabular-nums py-2 text-right">2</td>
                    <td className="tabular-nums py-2 text-right">₹899.00</td>
                    <td className="tabular-nums py-2 text-right font-semibold">₹1,798.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-medium text-gs-heading">Slim Fit Denim (32)</td>
                    <td className="tabular-nums py-2 text-right">1</td>
                    <td className="tabular-nums py-2 text-right">₹1,499.00</td>
                    <td className="tabular-nums py-2 text-right font-semibold">₹1,499.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {showGstSplit && (
              <div className="mt-3 rounded bg-gs-bg p-2.5 text-[11px] text-gs-body tabular-nums">
                CGST (6%): ₹176.62 · SGST (6%): ₹176.62 · Total Tax: ₹353.24
              </div>
            )}

            <div className="mt-3 flex justify-between border-t border-gs-border pt-2.5 text-[14px] font-bold text-gs-navy">
              <span>TOTAL AMOUNT</span>
              <span className="tabular-nums">₹3,297.00</span>
            </div>

            <div className="mt-4 border-t border-gs-border pt-3 text-[11px] text-gs-muted">
              <div className="whitespace-pre-line">{terms}</div>
              <div className="mt-2 font-medium text-gs-heading">{footerGreeting}</div>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-72 rounded-card-sm border border-gs-border bg-gs-surface p-4 text-center font-mono text-[12px] shadow-card">
            <div className="font-bold text-gs-navy">GARMENT SUITE</div>
            <div className="text-[10px] text-gs-muted">Main Flagship · Ukkadam</div>
            <div className="my-2 border-t border-dashed border-gs-border" />
            <div className="font-bold">{docTitle}</div>
            <div className="text-[11px] text-gs-muted">#INV-2026-8942</div>
            <div className="my-2 border-t border-dashed border-gs-border" />
            <div className="flex justify-between">
              <span>Polo (M) ×2</span>
              <span>₹1,798.00</span>
            </div>
            <div className="flex justify-between">
              <span>Denim (32) ×1</span>
              <span>₹1,499.00</span>
            </div>
            <div className="my-2 border-t border-dashed border-gs-border" />
            <div className="flex justify-between font-bold">
              <span>TOTAL</span>
              <span>₹3,297.00</span>
            </div>
            <div className="mt-3 text-[10px] text-gs-muted">{footerGreeting}</div>
          </div>
        )}
      </div>
    </div>
  );
}
