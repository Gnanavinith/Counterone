import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Wallet, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR, fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const canCollect = hasPermission(user?.role, PERMISSIONS.PAYMENT_CREATE);

  const [payOpen, setPayOpen] = useState(false);
  const [payRupees, setPayRupees] = useState('');
  const [payNotes, setPayNotes] = useState('');

  const detailQuery = useQuery({
    queryKey: ['customers', id],
    queryFn: () => apiClient.get(`/customers/${id}`),
  });

  const payDueMutation = useMutation({
    mutationFn: (payload) => apiClient.post(`/customers/${id}/payments`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setPayOpen(false);
      setPayRupees('');
      setPayNotes('');
    },
  });

  const customer = detailQuery.data?.data?.customer;
  const invoices = detailQuery.data?.data?.invoices || [];

  return (
    <DashboardLayout
      title={customer?.name || 'Customer'}
      actions={
        canCollect && (customer?.outstandingPaise || 0) > 0 ? (
          <button
            type="button"
            onClick={() => {
              setPayRupees(fromPaise(customer.outstandingPaise));
              setPayOpen(true);
            }}
            className="btn btn-primary"
          >
            <Wallet size={18} strokeWidth={1.75} />
            <span>Collect Due</span>
          </button>
        ) : null
      }
    >
      <div className="mb-4">
        <Link to="/customers" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Customers</span>
        </Link>
      </div>
      {detailQuery.isLoading ? (
        <div className="space-y-4">
          <SkeletonCards count={4} />
          <SkeletonTable rows={5} cols={4} />
        </div>
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load customer"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card">
              <div className="caption">Buyer &amp; Type</div>
              <div className="h2 mt-1">{customer?.phone}</div>
              <div className="caption mt-1 uppercase">
                {customer?.type || 'retail'} {customer?.gstin ? `· ${customer.gstin}` : ''}
              </div>
            </div>
            <div className="card">
              <div className="caption">Total Spent</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {formatINR(customer?.totalSpentPaise || 0)}
              </div>
              <div className="caption mt-1">{customer?.ordersCount || 0} bills</div>
            </div>
            <div className="card">
              <div className="caption">Credit Limit</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {formatINR(customer?.creditLimitPaise || 0)}
              </div>
              <div className="caption mt-1">
                Due days: {customer?.creditDueDays || 0}
              </div>
            </div>
            <div className="card">
              <div className="caption">Credit Balance Due</div>
              <div
                className={`amount text-left text-2xl font-bold mt-1 ${
                  (customer?.outstandingPaise || 0) > 0 ? 'text-[var(--danger)]' : ''
                }`}
              >
                {formatINR(customer?.outstandingPaise || 0)}
              </div>
            </div>
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Purchase History</h2>
            {invoices.length === 0 ? (
              <EmptyState icon={FileText} title="No bills for this buyer yet" />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Date</th>
                    <th>Mode</th>
                    <th>Status</th>
                    <th className="amount">Total</th>
                    <th className="amount">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-semibold">
                        <Link to={`/invoices/${inv.id}`} className="hover:text-[var(--primary)]">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="caption">{formatDateTime(inv.issuedAt)}</td>
                      <td className="uppercase text-xs">{inv.mode || 'retail'}</td>
                      <td>
                        <span className="badge uppercase">{inv.status}</span>
                      </td>
                      <td className="amount">{formatINR(inv.grandTotalPaise)}</td>
                      <td className="amount">{formatINR(inv.paidPaise || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {payOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              payDueMutation.mutate({
                amountPaise: toPaise(payRupees),
                notes: payNotes.trim() || undefined,
              });
            }}
            className="card w-full max-w-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Collect Part / Full Due</h2>
              <button type="button" onClick={() => setPayOpen(false)} aria-label="Close" className="btn">
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Amount Received (₹)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={payRupees}
                onChange={(e) => setPayRupees(e.target.value)}
                className="input amount"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Reference / Notes</label>
              <input
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="UPI / Cash receipt"
                className="input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={payDueMutation.isPending} className="btn btn-primary">
                {payDueMutation.isPending ? 'Saving...' : 'Record Payment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
