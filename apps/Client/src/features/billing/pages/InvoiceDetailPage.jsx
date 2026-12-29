import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Ban, MessageCircle, Printer } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import ReceiptModal from '@/features/billing/components/ReceiptModal.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const business = useAuthStore((s) => s.business);
  const canCancel = hasPermission(user?.role, PERMISSIONS.INVOICE_CANCEL);

  const [printOpen, setPrintOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const detailQuery = useQuery({
    queryKey: ['invoices', id],
    queryFn: () => apiClient.get(`/invoices/${id}`),
  });

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiClient.get('/settings'),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason) => apiClient.post(`/invoices/${id}/cancel`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      setCancelOpen(false);
      setCancelReason('');
    },
  });

  const invoice = detailQuery.data?.data?.invoice;
  const items = detailQuery.data?.data?.items || [];
  const payments = detailQuery.data?.data?.payments || [];
  const settings = settingsQuery.data?.data?.settings;

  const handleWhatsApp = () => {
    if (!invoice) return;
    const text = `Bill ${invoice.invoiceNumber} (${formatDateTime(invoice.issuedAt)}) - Total: ${formatINR(invoice.grandTotalPaise)}`;
    const digits = (invoice.customerId?.phone || '').replace(/\D/g, '');
    const phoneParam = digits.length === 10 ? `91${digits}` : digits;
    window.open(
      `https://wa.me/${phoneParam}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <DashboardLayout
      title={invoice?.invoiceNumber || 'Bill Detail'}
      actions={
        invoice ? (
          <button type="button" onClick={() => setPrintOpen(true)} className="btn btn-primary">
            <Printer size={18} strokeWidth={1.75} />
            <span>Print</span>
          </button>
        ) : null
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link to="/invoices" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Bills</span>
        </Link>
        {invoice && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleWhatsApp} className="btn">
              <MessageCircle size={18} strokeWidth={1.75} />
              <span>WhatsApp</span>
            </button>
            {canCancel && invoice.status !== 'cancelled' && invoice.status !== 'held' && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="btn btn-danger"
              >
                <Ban size={18} strokeWidth={1.75} />
                <span>Cancel Bill</span>
              </button>
            )}
          </div>
        )}
      </div>
      {detailQuery.isLoading ? (
        <div className="space-y-4">
          <SkeletonCards count={3} />
          <SkeletonTable rows={4} cols={5} />
        </div>
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load bill"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          {invoice?.status === 'cancelled' && (
            <div className="card border-[var(--danger)]/40 text-sm text-[var(--danger)]">
              Cancelled by {invoice.cancelledBy?.name || 'Staff'} on{' '}
              {formatDateTime(invoice.cancelledAt)} — Reason: {invoice.cancelReason}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card">
              <div className="caption">Status</div>
              <div className="h2 mt-1 uppercase">{invoice?.status}</div>
              <div className="caption mt-1">{formatDateTime(invoice?.issuedAt)}</div>
            </div>
            <div className="card">
              <div className="caption">Customer</div>
              <div className="h2 mt-1">{invoice?.customerId?.name || 'Walk-in'}</div>
              <div className="caption mt-1">{invoice?.customerId?.phone || '—'}</div>
            </div>
            <div className="card">
              <div className="caption">Grand Total</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {formatINR(invoice?.grandTotalPaise)}
              </div>
              <div className="caption mt-1">Paid: {formatINR(invoice?.paidPaise || 0)}</div>
            </div>
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Line Items</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="amount">Qty</th>
                  <th className="amount">Price</th>
                  <th className="amount">Discount</th>
                  <th className="amount">GST</th>
                  <th className="amount">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <div className="font-medium">{it.name}</div>
                      <div className="caption">{it.sku}</div>
                    </td>
                    <td className="amount">{it.qty}</td>
                    <td className="amount">{formatINR(it.unitPricePaise)}</td>
                    <td className="amount">{formatINR(it.discountPaise || 0)}</td>
                    <td className="amount">{it.gstRatePercent}%</td>
                    <td className="amount">{formatINR(it.totalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {cancelOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  cancelMutation.mutate(cancelReason);
                }}
                className="card w-full max-w-md space-y-4"
              >
                <h2 className="h2">Cancel Bill</h2>
                <p className="caption">
                  Bills are never deleted. Cancelling restores stock and logs your user &amp; reason.
                </p>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason for cancellation"
                  className="input"
                />
                {cancelMutation.isError && (
                  <div className="text-sm text-[var(--danger)]">
                    {cancelMutation.error?.message}
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setCancelOpen(false)} className="btn">
                    Keep Bill
                  </button>
                  <button
                    type="submit"
                    disabled={cancelMutation.isPending}
                    className="btn btn-danger"
                  >
                    {cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancel'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <ReceiptModal
            open={printOpen}
            onClose={() => setPrintOpen(false)}
            invoice={invoice}
            items={items}
            payments={payments}
            business={business}
            settings={settings}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
