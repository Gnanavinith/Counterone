import React from 'react';

const PAYMENT_BADGE = {
  Paid: 'bg-gs-success-light text-gs-success',
  'Partially Paid': 'bg-gs-warning-light text-gs-warning',
  Unpaid: 'bg-gs-danger-light text-gs-danger',
  Refunded: 'bg-gs-primary-light text-gs-info',
};

const INVOICE_BADGE = {
  Completed: 'bg-gs-primary-light text-gs-royal',
  Pending: 'bg-gs-warning-light text-gs-warning',
  Voided: 'bg-gs-bg text-gs-muted',
};

export default function InvoiceTable({ invoices, onView, onPrint, onDownload }) {
  return (
    <div className="overflow-hidden rounded-card border border-gs-border bg-gs-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gs-border bg-gs-bg/50 text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
              <th className="px-4 py-3">Invoice Number</th>
              <th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3 text-right">Total Amount</th>
              <th className="px-4 py-3">Payment Status</th>
              <th className="px-4 py-3">Invoice Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-gs-bg/40">
                <td className="tabular-nums px-4 py-3 font-semibold text-gs-bright">
                  <button type="button" onClick={() => onView?.(inv)} className="hover:underline">
                    {inv.id}
                  </button>
                </td>
                <td className="tabular-nums px-4 py-3 text-gs-muted">{inv.date}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gs-heading">{inv.customer}</div>
                  {inv.phone && <div className="text-[11px] text-gs-muted">{inv.phone}</div>}
                </td>
                <td className="px-4 py-3">{inv.items}</td>
                <td className="tabular-nums px-4 py-3 text-right font-semibold text-gs-heading">
                  ₹{inv.total.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-md px-2.5 py-0.5 text-[12px] font-medium ${PAYMENT_BADGE[inv.paymentStatus]}`}
                  >
                    {inv.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-md px-2.5 py-0.5 text-[12px] font-medium ${INVOICE_BADGE[inv.invoiceStatus]}`}
                  >
                    {inv.invoiceStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView?.(inv)}
                      className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrint?.(inv)}
                      className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                    >
                      Print
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload?.(inv)}
                      className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                    >
                      PDF
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gs-border px-4 py-3 text-[12px] text-gs-muted">
        <span className="tabular-nums">Showing 1–{invoices.length} of 1,248 invoices</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="rounded-control border border-gs-border bg-gs-surface px-3 py-1.5 text-gs-body hover:bg-gs-bg"
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-control bg-gs-royal px-3 py-1.5 font-semibold text-white"
          >
            1
          </button>
          <button
            type="button"
            className="rounded-control border border-gs-border bg-gs-surface px-3 py-1.5 text-gs-body hover:bg-gs-bg"
          >
            2
          </button>
          <button
            type="button"
            className="rounded-control border border-gs-border bg-gs-surface px-3 py-1.5 text-gs-body hover:bg-gs-bg"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
