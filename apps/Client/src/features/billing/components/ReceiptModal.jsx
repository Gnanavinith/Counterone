import React, { useEffect, useState } from 'react';
import { MessageCircle, Printer, X } from 'lucide-react';
import { formatDateTime, formatINR } from '@/shared/utils/format.js';

export default function ReceiptModal({
  open,
  onClose,
  invoice,
  items = [],
  payments = [],
  business,
  settings,
}) {
  const [format, setFormat] = useState(
    invoice?.mode === 'wholesale' ? 'a4' : 'thermal'
  );

  useEffect(() => {
    if (invoice) {
      setFormat(invoice.mode === 'wholesale' ? 'a4' : 'thermal');
    }
  }, [invoice]);

  if (!open || !invoice) return null;

  const shopName = business?.tradeName || business?.name || 'GarmentSuite';
  const customerPhone = invoice.customerId?.phone || '';
  const totalDiscount = (invoice.itemDiscountPaise || 0) + (invoice.billDiscountPaise || 0);
  const docTitle =
    invoice.documentType === 'bill_of_supply' ? 'BILL OF SUPPLY' : 'TAX INVOICE';

  const handleWhatsAppShare = () => {
    const lines = [
      `*${shopName}* (${docTitle})`,
      `Bill No: ${invoice.invoiceNumber}`,
      `Date: ${formatDateTime(invoice.issuedAt)}`,
      '',
      ...items.map(
        (it) => `• ${it.name} x${it.qty} = ${formatINR(it.totalPaise)}`
      ),
      '',
      `Total: *${formatINR(invoice.grandTotalPaise)}*`,
      settings?.invoiceFooterGreeting || 'Thank you for shopping with us!',
    ];
    const digits = customerPhone.replace(/\D/g, '');
    const phoneParam = digits.length === 10 ? `91${digits}` : digits;
    const url = `https://wa.me/${phoneParam}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Receipt preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFormat('thermal')}
              className={`btn ${format === 'thermal' ? 'btn-primary' : ''}`}
            >
              80mm Thermal
            </button>
            <button
              type="button"
              onClick={() => setFormat('a4')}
              className={`btn ${format === 'a4' ? 'btn-primary' : ''}`}
            >
              A4 Invoice
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleWhatsAppShare} className="btn">
              <MessageCircle size={18} strokeWidth={1.75} />
              <span>WhatsApp</span>
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              <Printer size={18} strokeWidth={1.75} />
              <span>Print</span>
            </button>
            <button type="button" onClick={onClose} aria-label="Close" className="btn">
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div
          className={`receipt mx-auto rounded-lg border border-[var(--border)] p-4 ${
            format === 'thermal' ? 'max-w-[320px] text-xs' : 'w-full text-sm'
          }`}
        >
          <div className="border-b border-dashed border-[var(--border)] pb-3 text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              {docTitle}
            </div>
            <div className="font-bold text-base">{shopName}</div>
            {business?.address && <div className="caption">{business.address}</div>}
            {business?.phone && <div className="caption">Ph: {business.phone}</div>}
            {business?.gstin && <div className="caption">GSTIN: {business.gstin}</div>}
          </div>

          <div className="my-3 flex justify-between gap-2 border-b border-dashed border-[var(--border)] pb-3">
            <div>
              <div>
                <span className="text-[var(--muted)]">Bill:</span>{' '}
                <span className="font-semibold">{invoice.invoiceNumber}</span>
              </div>
              {invoice.customerId?.name && (
                <div>
                  <span className="text-[var(--muted)]">Buyer:</span>{' '}
                  {invoice.customerId.name} {customerPhone ? `(${customerPhone})` : ''}
                </div>
              )}
              {invoice.customerId?.gstin && (
                <div className="caption">Buyer GSTIN: {invoice.customerId.gstin}</div>
              )}
            </div>
            <div className="text-right">
              <div>{formatDateTime(invoice.issuedAt)}</div>
              <div className="uppercase">{invoice.mode || 'retail'} · {invoice.status}</div>
            </div>
          </div>

          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th className="py-1">Item</th>
                <th className="py-1 text-right">Qty</th>
                <th className="py-1 text-right">Rate</th>
                <th className="py-1 text-right">Amt</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => (
                <tr key={it.id || idx} className="border-b border-[var(--border)]/50">
                  <td className="py-1.5 pr-2">
                    <div className="font-medium">{it.name}</div>
                    <div className="caption">
                      {it.sku} · GST {it.gstRatePercent}%
                    </div>
                  </td>
                  <td className="amount py-1.5">{it.qty}</td>
                  <td className="amount py-1.5">{formatINR(it.unitPricePaise)}</td>
                  <td className="amount py-1.5">{formatINR(it.totalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3 space-y-1 border-t border-dashed border-[var(--border)] pt-3">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Subtotal</span>
              <span className="amount">{formatINR(invoice.grossPaise)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Discount</span>
                <span className="amount">-{formatINR(totalDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Taxable</span>
              <span className="amount">{formatINR(invoice.taxablePaise)}</span>
            </div>
            {invoice.documentType !== 'bill_of_supply' &&
              (invoice.isInterState ? (
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">IGST</span>
                  <span className="amount">{formatINR(invoice.igstPaise)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">CGST</span>
                    <span className="amount">{formatINR(invoice.cgstPaise)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">SGST</span>
                    <span className="amount">{formatINR(invoice.sgstPaise)}</span>
                  </div>
                </>
              ))}
            {invoice.roundOffPaise !== 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Round Off</span>
                <span className="amount">{formatINR(invoice.roundOffPaise)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-bold">
              <span>Grand Total</span>
              <span className="amount">{formatINR(invoice.grandTotalPaise)}</span>
            </div>
          </div>

          {payments.length > 0 && (
            <div className="mt-3 border-t border-dashed border-[var(--border)] pt-2">
              <div className="caption mb-1">Payments</div>
              {payments.map((p, idx) => (
                <div key={p.id || idx} className="flex justify-between text-xs">
                  <span className="uppercase">{p.method}</span>
                  <span className="amount">{formatINR(p.amountPaise)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 border-t border-dashed border-[var(--border)] pt-3 text-center">
            <div>{settings?.invoiceFooterGreeting || 'Thank you for shopping with us!'}</div>
            {settings?.invoiceTerms && <div className="caption mt-1">{settings.invoiceTerms}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
