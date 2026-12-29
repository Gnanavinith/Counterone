import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Plus, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function TransfersPage() {
  const user = useAuthStore((s) => s.user);
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const activeBranchId = selectedBranchId || branches[0]?.id || '';
  const canTransfer = hasPermission(user?.role, PERMISSIONS.TRANSFER_MANAGE);

  const [transferOpen, setTransferOpen] = useState(false);
  const [fromBranchId, setFromBranchId] = useState('');
  const [toBranchId, setToBranchId] = useState('');
  const [transferVariantId, setTransferVariantId] = useState('');
  const [transferQty, setTransferQty] = useState('5');
  const [transferNotes, setTransferNotes] = useState('');

  const [receiveTarget, setReceiveTarget] = useState(null);
  const [receivedQtys, setReceivedQtys] = useState({});
  const [formError, setFormError] = useState('');

  const transfersQuery = useQuery({
    queryKey: ['inventory', 'transfers', selectedBranchId],
    queryFn: () =>
      apiClient.get('/inventory/transfers', {
        params: selectedBranchId ? { branchId: selectedBranchId } : {},
      }),
  });

  const variantsLookupQuery = useQuery({
    queryKey: ['products', 'lookup', 'all', activeBranchId],
    queryFn: () => apiClient.get('/products/lookup', { params: { branchId: activeBranchId } }),
    enabled: transferOpen,
  });

  const requestTransferMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/inventory/transfers', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', 'transfers'] });
      setTransferOpen(false);
      setTransferNotes('');
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Transfer request failed'),
  });

  const transferActionMutation = useMutation({
    mutationFn: ({ id, action, body }) =>
      apiClient.post(`/inventory/transfers/${id}/${action}`, body || {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      setReceiveTarget(null);
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Transfer action failed'),
  });

  const openNewTransfer = () => {
    setFormError('');
    setFromBranchId(branches[0]?.id || '');
    setToBranchId(branches[1]?.id || branches[0]?.id || '');
    setTransferOpen(true);
  };

  const transfers = transfersQuery.data?.data?.transfers || [];
  const allVariants = variantsLookupQuery.data?.data?.items || [];

  return (
    <DashboardLayout
      title="Transfers"
      actions={
        canTransfer ? (
          <button type="button" onClick={openNewTransfer} className="btn btn-primary">
            <Plus size={18} strokeWidth={1.75} />
            <span>New Transfer</span>
          </button>
        ) : null
      }
    >
      {formError && (
        <div className="card mb-4 border-[var(--danger)]/40 text-sm text-[var(--danger)]">
          {formError}
        </div>
      )}

      {transfersQuery.isLoading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : transfersQuery.isError ? (
        <ErrorState
          title="Could not load transfers"
          message={transfersQuery.error?.message}
          onRetry={() => transfersQuery.refetch()}
        />
      ) : transfers.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No branch transfers yet"
          description="Move stock between branches with request, dispatch, and receive tracking."
          action={
            canTransfer ? (
              <button type="button" onClick={openNewTransfer} className="btn btn-primary">
                <Plus size={18} strokeWidth={1.75} />
                <span>New Transfer</span>
              </button>
            ) : null
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Transfer #</th>
                <th>From → To</th>
                <th>Items</th>
                <th>Status</th>
                <th className="amount">Shortage</th>
                {canTransfer && <th className="text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {transfers.map((tr) => {
                const totalQty = (tr.items || []).reduce((s, i) => s + i.qty, 0);
                const totalShortage = (tr.items || []).reduce(
                  (s, i) => s + (i.shortageQty || 0),
                  0
                );
                return (
                  <tr key={tr.id}>
                    <td className="font-semibold">{tr.transferNumber}</td>
                    <td>
                      {tr.fromBranchId?.name || 'Source'} → {tr.toBranchId?.name || 'Dest'}
                    </td>
                    <td className="caption">
                      {tr.items?.length || 0} SKUs ({totalQty} pcs)
                    </td>
                    <td>
                      <span className="badge uppercase">{tr.status}</span>
                    </td>
                    <td
                      className={`amount ${totalShortage > 0 ? 'text-[var(--danger)]' : ''}`}
                    >
                      {totalShortage}
                    </td>
                    {canTransfer && (
                      <td className="text-right">
                        <div className="inline-flex gap-2">
                          {tr.status === 'requested' && (
                            <button
                              type="button"
                              onClick={() =>
                                transferActionMutation.mutate({ id: tr.id, action: 'approve' })
                              }
                              className="btn"
                            >
                              Approve
                            </button>
                          )}
                          {(tr.status === 'requested' || tr.status === 'approved') && (
                            <button
                              type="button"
                              onClick={() =>
                                transferActionMutation.mutate({ id: tr.id, action: 'dispatch' })
                              }
                              className="btn"
                            >
                              Dispatch
                            </button>
                          )}
                          {tr.status === 'dispatched' && (
                            <button
                              type="button"
                              onClick={() => {
                                const map = {};
                                for (const it of tr.items || []) {
                                  map[it.variantId] = String(it.qty);
                                }
                                setReceivedQtys(map);
                                setReceiveTarget(tr);
                              }}
                              className="btn btn-primary"
                            >
                              Receive
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {transferOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const chosen = allVariants.find((v) => v.variantId === transferVariantId);
              if (!chosen) return;
              requestTransferMutation.mutate({
                fromBranchId,
                toBranchId,
                notes: transferNotes.trim() || undefined,
                items: [
                  {
                    productId: chosen.productId,
                    variantId: chosen.variantId,
                    sku: chosen.sku,
                    name: chosen.productName,
                    qty: Number(transferQty) || 1,
                  },
                ],
              });
            }}
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">New Transfer</h2>
              <button
                type="button"
                onClick={() => setTransferOpen(false)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">From Branch</label>
                <select
                  required
                  value={fromBranchId}
                  onChange={(e) => setFromBranchId(e.target.value)}
                  className="input"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">To Branch</label>
                <select
                  required
                  value={toBranchId}
                  onChange={(e) => setToBranchId(e.target.value)}
                  className="input"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Product Variant</label>
              <select
                required
                value={transferVariantId}
                onChange={(e) => setTransferVariantId(e.target.value)}
                className="input"
              >
                <option value="">Select variant</option>
                {allVariants.map((v) => (
                  <option key={v.variantId} value={v.variantId}>
                    {v.productName} ({v.size}, {v.color}) — {v.sku}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="input amount"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <input
                  value={transferNotes}
                  onChange={(e) => setTransferNotes(e.target.value)}
                  className="input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTransferOpen(false)} className="btn">
                Cancel
              </button>
              <button
                type="submit"
                disabled={requestTransferMutation.isPending}
                className="btn btn-primary"
              >
                {requestTransferMutation.isPending ? 'Saving...' : 'Request Transfer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {receiveTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              transferActionMutation.mutate({
                id: receiveTarget.id,
                action: 'receive',
                body: {
                  receivedItems: (receiveTarget.items || []).map((it) => ({
                    variantId: it.variantId,
                    receivedQty: Number(receivedQtys[it.variantId] ?? it.qty),
                  })),
                },
              });
            }}
            className="card w-full max-w-md space-y-4"
          >
            <h2 className="h2">Receive Transfer — {receiveTarget.transferNumber}</h2>
            {(receiveTarget.items || []).map((it) => (
              <div key={it.variantId} className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{it.name || it.sku}</div>
                  <div className="caption">Dispatched: {it.qty}</div>
                </div>
                <input
                  type="number"
                  min="0"
                  max={it.qty}
                  value={receivedQtys[it.variantId] ?? it.qty}
                  onChange={(e) =>
                    setReceivedQtys((prev) => ({ ...prev, [it.variantId]: e.target.value }))
                  }
                  className="input amount w-24"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReceiveTarget(null)} className="btn">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Receive
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
