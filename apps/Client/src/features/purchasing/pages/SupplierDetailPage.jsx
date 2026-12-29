import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Truck, Undo2, Wallet, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR, fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function SupplierDetailPage() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const canWrite = hasPermission(user?.role, PERMISSIONS.PURCHASE_WRITE);

  const [tab, setTab] = useState('purchases');
  const [payOpen, setPayOpen] = useState(false);
  const [amountRupees, setAmountRupees] = useState('');
  const [method, setMethod] = useState('bank_transfer');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [payError, setPayError] = useState('');

  const detailQuery = useQuery({
    queryKey: ['suppliers', id],
    queryFn: () => apiClient.get(`/suppliers/${id}`),
  });

  const payMutation = useMutation({
    mutationFn: (payload) => apiClient.post(`/suppliers/${id}/payments`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setPayOpen(false);
      setAmountRupees('');
      setReference('');
      setNotes('');
      setPayError('');
    },
    onError: (err) => setPayError(err?.message || 'Could not record payment'),
  });

  const supplier = detailQuery.data?.data?.supplier;
  const purchases = detailQuery.data?.data?.purchases || [];
  const payments = detailQuery.data?.data?.payments || [];
  const returns = detailQuery.data?.data?.returns || [];

  return (
    <DashboardLayout
      title={supplier?.name || 'Supplier'}
      actions={
        canWrite && supplier ? (
          <button
            type="button"
            onClick={() => {
              setPayError('');
              setAmountRupees(fromPaise(supplier.outstandingPaise || 0));
              setPayOpen(true);
            }}
            className="btn btn-primary"
          >
            <Wallet size={18} strokeWidth={1.75} />
            <span>Record Payment</span>
          </button>
        ) : null
      }
    >
      {detailQuery.isLoading ? (
        <div className="space-y-4">
          <SkeletonCards count={4} />
          <SkeletonTable rows={5} cols={5} />
        </div>
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load supplier"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Link to="/purchasing/suppliers" className="btn">
              <ArrowLeft size={18} strokeWidth={1.75} />
              <span>Back to Suppliers</span>
            </Link>
            <span
              className={`badge ${
                supplier?.isActive ? 'text-[var(--success)]' : 'text-[var(--muted)]'
              }`}
            >
              {supplier?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card">
              <div className="caption">Contact</div>
              <div className="h3 mt-1">{supplier?.contactPerson || supplier?.name}</div>
              <div className="caption mt-1">{supplier?.phone}</div>
              {supplier?.email && <div className="caption">{supplier.email}</div>}
            </div>
            <div className="card">
              <div className="caption">GSTIN &amp; Location</div>
              <div className="h3 mt-1">{supplier?.gstin || 'Unregistered'}</div>
              <div className="caption mt-1">
                {[supplier?.city, supplier?.state].filter(Boolean).join(', ') || '—'}
              </div>
              {supplier?.paymentTerms && (
                <div className="caption">Terms: {supplier.paymentTerms}</div>
              )}
            </div>
            <div className="card">
              <div className="caption">Total Purchases</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {formatINR(supplier?.totalPurchasesPaise || 0)}
              </div>
              <div className="caption mt-1">{supplier?.poCount || 0} invoices</div>
            </div>
            <div className="card">
              <div className="caption">Outstanding Balance</div>
              <div
                className={`amount text-left text-2xl font-bold mt-1 ${
                  (supplier?.outstandingPaise || 0) > 0 ? 'text-[var(--danger)]' : ''
                }`}
              >
                {formatINR(supplier?.outstandingPaise || 0)}
              </div>
            </div>
          </div>

          {(supplier?.address || supplier?.notes) && (
            <div className="card space-y-1 text-sm">
              {supplier.address && (
                <div>
                  <span className="text-[var(--muted)]">Address:</span> {supplier.address}
                </div>
              )}
              {supplier.notes && (
                <div>
                  <span className="text-[var(--muted)]">Notes:</span> {supplier.notes}
                </div>
              )}
            </div>
          )}

          {/* Sub-tabs inside page body */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('purchases')}
              className={`btn ${tab === 'purchases' ? 'btn-primary' : ''}`}
            >
              <Truck size={18} strokeWidth={1.75} />
              <span>Purchases ({purchases.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('payments')}
              className={`btn ${tab === 'payments' ? 'btn-primary' : ''}`}
            >
              <Wallet size={18} strokeWidth={1.75} />
              <span>Payments ({payments.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('returns')}
              className={`btn ${tab === 'returns' ? 'btn-primary' : ''}`}
            >
              <Undo2 size={18} strokeWidth={1.75} />
              <span>Returns ({returns.length})</span>
            </button>
          </div>

          {tab === 'purchases' && (
            <div className="card overflow-x-auto">
              {purchases.length === 0 ? (
                <EmptyState icon={Truck} title="No purchases from this supplier yet" />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Branch</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th className="amount">Total</th>
                      <th className="amount">Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((p) => (
                      <tr key={p.id}>
                        <td className="font-semibold">{p.purchaseInvoiceNo}</td>
                        <td className="caption">{p.branchId?.name || '—'}</td>
                        <td className="caption">{formatDateTime(p.purchaseDate)}</td>
                        <td>
                          <span className="badge uppercase">{p.paymentStatus}</span>
                        </td>
                        <td className="amount">{formatINR(p.totalPaise)}</td>
                        <td className="amount">{formatINR(p.paidPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'payments' && (
            <div className="card overflow-x-auto">
              {payments.length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="No supplier payments recorded"
                  action={
                    canWrite ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAmountRupees(fromPaise(supplier?.outstandingPaise || 0));
                          setPayOpen(true);
                        }}
                        className="btn btn-primary"
                      >
                        Record Payment
                      </button>
                    ) : null
                  }
                />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Method</th>
                      <th>Reference</th>
                      <th>Recorded By</th>
                      <th className="amount">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="caption">{formatDateTime(pay.paidAt)}</td>
                        <td className="uppercase text-xs font-semibold">
                          {pay.method.replace('_', ' ')}
                        </td>
                        <td className="caption">{pay.reference || pay.notes || '—'}</td>
                        <td className="caption">{pay.createdBy?.name || '—'}</td>
                        <td className="amount">{formatINR(pay.amountPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'returns' && (
            <div className="card overflow-x-auto">
              {returns.length === 0 ? (
                <EmptyState icon={Undo2} title="No purchase returns yet" />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Purchase #</th>
                      <th>Reason</th>
                      <th>By</th>
                      <th className="amount">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returns.map((ret) => (
                      <tr key={ret.id}>
                        <td className="caption">{formatDateTime(ret.createdAt)}</td>
                        <td className="font-semibold">
                          {ret.purchaseId?.purchaseInvoiceNo || '—'}
                        </td>
                        <td>{ret.reason}</td>
                        <td className="caption">{ret.createdBy?.name || '—'}</td>
                        <td className="amount">{formatINR(ret.totalPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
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
              payMutation.mutate({
                amountPaise: toPaise(amountRupees),
                method,
                reference: reference.trim(),
                notes: notes.trim(),
              });
            }}
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Record Payment</h2>
              <button type="button" onClick={() => setPayOpen(false)} aria-label="Close" className="btn">
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            {payError && <div className="text-sm text-[var(--danger)]">{payError}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amountRupees}
                  onChange={(e) => setAmountRupees(e.target.value)}
                  className="input amount"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="input"
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Reference / UTR</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Notes</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={payMutation.isPending} className="btn btn-primary">
                {payMutation.isPending ? 'Saving...' : 'Save Payment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
