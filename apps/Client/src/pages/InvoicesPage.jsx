import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Eye, FileText, ReceiptIndianRupee, Search, Undo2, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR, fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function InvoicesPage() {
  const user = useAuthStore((s) => s.user);
  const branches = useAuthStore((s) => s.branches);
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const canReadReturns = hasPermission(user?.role, PERMISSIONS.RETURN_READ);
  const canCreateReturn = hasPermission(user?.role, PERMISSIONS.RETURN_CREATE);
  const canCreateBill = hasPermission(user?.role, PERMISSIONS.INVOICE_CREATE);

  const [tab, setTab] = useState('bills');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const [returnTarget, setReturnTarget] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [returnReason, setReturnReason] = useState('');
  const [refundMethod, setRefundMethod] = useState('cash');
  const [returnError, setReturnError] = useState('');

  const invoicesQuery = useQuery({
    queryKey: ['invoices', { search, status, branchId }],
    queryFn: () =>
      apiClient.get('/invoices', {
        params: {
          search: search.trim() || undefined,
          status: status || undefined,
          branchId: branchId || undefined,
          limit: 50,
        },
      }),
    enabled: tab === 'bills',
  });

  const returnsQuery = useQuery({
    queryKey: ['returns'],
    queryFn: () => apiClient.get('/returns'),
    enabled: tab === 'returns' && canReadReturns,
  });

  const createReturnMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/returns', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['returns'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      setReturnTarget(null);
      setReturnReason('');
      setReturnError('');
    },
    onError: (err) => setReturnError(err?.message || 'Could not process return'),
  });

  const openReturnDialog = async (inv) => {
    setReturnError('');
    try {
      const detail = await apiClient.get(`/invoices/${inv.id}`);
      const items = detail.data?.items || [];
      setReturnTarget(detail.data?.invoice || inv);
      setReturnItems(
        items.map((it) => ({
          variantId: it.variantId,
          name: it.name,
          maxQty: it.qty,
          qty: it.qty,
          unitPricePaise: Math.round((it.totalPaise || 0) / Math.max(1, it.qty)),
          selected: true,
        }))
      );
    } catch (err) {
      setReturnError(err?.message || 'Could not load invoice items');
    }
  };

  const handleSubmitReturn = (e) => {
    e.preventDefault();
    const chosen = returnItems.filter((it) => it.selected && it.qty > 0);
    if (!chosen.length) {
      setReturnError('Select at least one item to return.');
      return;
    }
    const refundAmountPaise = chosen.reduce(
      (sum, it) => sum + it.qty * it.unitPricePaise,
      0
    );
    createReturnMutation.mutate({
      branchId: returnTarget.branchId || branchId || branches[0]?.id,
      originalInvoiceId: returnTarget.id,
      customerId: returnTarget.customerId?.id || returnTarget.customerId || undefined,
      type: refundMethod === 'even_exchange' ? 'exchange' : 'return',
      reason: returnReason.trim(),
      refundAmountPaise,
      refundMethod,
      items: chosen.map((it) => ({
        variantId: it.variantId,
        qty: it.qty,
        unitPricePaise: it.unitPricePaise,
      })),
    });
  };

  const invoices = invoicesQuery.data?.data?.invoices || [];
  const returns = returnsQuery.data?.data?.returns || [];

  return (
    <DashboardLayout
      title="Bills & Returns"
      actions={
        canCreateBill ? (
          <Link to="/pos" className="btn btn-primary">
            <ReceiptIndianRupee size={18} strokeWidth={1.75} />
            <span>New Bill</span>
          </Link>
        ) : null
      }
    >
      {canReadReturns && (
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('bills')}
            className={`btn ${tab === 'bills' ? 'btn-primary' : ''}`}
          >
            <FileText size={18} strokeWidth={1.75} />
            <span>Bills</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('returns')}
            className={`btn ${tab === 'returns' ? 'btn-primary' : ''}`}
          >
            <Undo2 size={18} strokeWidth={1.75} />
            <span>Returns</span>
          </button>
        </div>
      )}
      {tab === 'bills' ? (
        <div className="space-y-4">
          <div className="card flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                size={18}
                strokeWidth={1.75}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bill number..."
                className="input pl-10"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input w-48"
            >
              <option value="">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="issued">Issued</option>
              <option value="held">Held</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {invoicesQuery.isLoading ? (
            <SkeletonTable rows={6} cols={6} />
          ) : invoicesQuery.isError ? (
            <ErrorState
              title="Could not load bills"
              message={invoicesQuery.error?.message}
              onRetry={() => invoicesQuery.refetch()}
            />
          ) : invoices.length === 0 ? (
            <EmptyState icon={FileText} title="No bills found" />
          ) : (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Cashier</th>
                    <th>Status</th>
                    <th className="amount">Total</th>
                    <th className="text-right">Actions</th>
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
                      <td>{inv.customerId?.name || 'Walk-in'}</td>
                      <td className="caption">{inv.createdBy?.name || '—'}</td>
                      <td>
                        <span className="badge uppercase">{inv.status}</span>
                      </td>
                      <td className="amount">{formatINR(inv.grandTotalPaise)}</td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link to={`/invoices/${inv.id}`} className="btn">
                            <Eye size={18} strokeWidth={1.75} />
                            <span>View</span>
                          </Link>
                          {canCreateReturn &&
                            inv.status !== 'cancelled' &&
                            inv.status !== 'held' &&
                            inv.status !== 'refunded' && (
                              <button
                                type="button"
                                onClick={() => openReturnDialog(inv)}
                                className="btn"
                              >
                                <Undo2 size={18} strokeWidth={1.75} />
                                <span>Return</span>
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {returnsQuery.isLoading ? (
            <SkeletonTable rows={5} cols={6} />
          ) : returnsQuery.isError ? (
            <ErrorState
              title="Could not load returns"
              message={returnsQuery.error?.message}
              onRetry={() => returnsQuery.refetch()}
            />
          ) : returns.length === 0 ? (
            <EmptyState
              icon={Undo2}
              title="No returns recorded"
              description="Returns processed from a bill appear here."
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Type &amp; Reason</th>
                    <th>Processed By</th>
                    <th>Method</th>
                    <th className="amount">Refund</th>
                  </tr>
                </thead>
                <tbody>
                  {returns.map((ret) => (
                    <tr key={ret.id}>
                      <td className="font-semibold">
                        {ret.originalInvoiceId?.invoiceNumber || '—'}
                      </td>
                      <td className="caption">{formatDateTime(ret.createdAt)}</td>
                      <td>{ret.customerId?.name || 'Walk-in'}</td>
                      <td>
                        <div className="uppercase text-xs font-semibold">{ret.type}</div>
                        <div className="caption">{ret.reason || '—'}</div>
                      </td>
                      <td className="caption">{ret.createdBy?.name || '—'}</td>
                      <td className="uppercase">{ret.refundMethod?.replace('_', ' ')}</td>
                      <td className="amount">{formatINR(ret.refundAmountPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {returnTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form onSubmit={handleSubmitReturn} className="card w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Return / Exchange — {returnTarget.invoiceNumber}</h2>
              <button
                type="button"
                onClick={() => setReturnTarget(null)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            {returnError && <div className="text-sm text-[var(--danger)]">{returnError}</div>}

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {returnItems.map((it, idx) => (
                <div
                  key={it.variantId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-2.5"
                >
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={it.selected}
                      onChange={(e) =>
                        setReturnItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, selected: e.target.checked } : row
                          )
                        )
                      }
                    />
                    <span>{it.name}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max={it.maxQty}
                      value={it.qty}
                      onChange={(e) =>
                        setReturnItems((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, qty: Math.min(it.maxQty, Math.max(1, Number(e.target.value) || 1)) }
                              : row
                          )
                        )
                      }
                      className="input amount w-20"
                    />
                    <span className="amount text-sm">
                      {formatINR(it.qty * it.unitPricePaise)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Refund Method</label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value)}
                  className="input"
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="store_credit">Store Credit</option>
                  <option value="even_exchange">Even Exchange</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Reason *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Size mismatch / defective"
                  className="input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setReturnTarget(null)} className="btn">
                Cancel
              </button>
              <button
                type="submit"
                disabled={createReturnMutation.isPending}
                className="btn btn-primary"
              >
                {createReturnMutation.isPending ? 'Processing...' : 'Confirm Return'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
