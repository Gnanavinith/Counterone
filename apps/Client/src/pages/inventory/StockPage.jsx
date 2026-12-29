import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Package, SlidersHorizontal, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function StockPage() {
  const user = useAuthStore((s) => s.user);
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const activeBranchId = selectedBranchId || branches[0]?.id || '';
  const canAdjust = hasPermission(user?.role, PERMISSIONS.INVENTORY_ADJUST);

  const [adjustRow, setAdjustRow] = useState(null);
  const [adjustDelta, setAdjustDelta] = useState('0');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [formError, setFormError] = useState('');

  const inventoryQuery = useQuery({
    queryKey: ['inventory', selectedBranchId],
    queryFn: () =>
      apiClient.get('/inventory', {
        params: selectedBranchId ? { branchId: selectedBranchId } : {},
      }),
  });

  const adjustMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/inventory/adjust', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setAdjustRow(null);
      setAdjustDelta('0');
      setAdjustNotes('');
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Adjustment failed'),
  });

  const stockRows = inventoryQuery.data?.data?.inventory || [];

  return (
    <DashboardLayout title="Current Stock">
      {inventoryQuery.isLoading ? (
        <SkeletonTable rows={6} cols={6} />
      ) : inventoryQuery.isError ? (
        <ErrorState
          title="Could not load inventory"
          message={inventoryQuery.error?.message}
          onRetry={() => inventoryQuery.refetch()}
        />
      ) : stockRows.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No stock records"
          description="Add products or record a purchase to populate stock."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant / SKU</th>
                <th className="amount">Selling</th>
                <th className="amount">On Hand</th>
                <th className="amount">Reorder At</th>
                {canAdjust && <th className="text-right">Action</th>}
              </tr>
            </thead>
            <tbody>
              {stockRows.map((row) => (
                <tr key={row.id}>
                  <td className="font-medium">{row.productId?.name || 'Product'}</td>
                  <td>
                    <div>{row.variantId?.sku || '—'}</div>
                    <div className="caption">
                      {row.variantId?.size} · {row.variantId?.color}
                    </div>
                  </td>
                  <td className="amount">
                    {row.variantId ? formatINR(row.variantId.sellingPricePaise) : '—'}
                  </td>
                  <td
                    className={`amount ${
                      row.quantity <= row.reorderLevel ? 'text-[var(--danger)]' : ''
                    }`}
                  >
                    {row.quantity}
                  </td>
                  <td className="amount caption">{row.reorderLevel}</td>
                  {canAdjust && (
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError('');
                          setAdjustRow(row);
                          setAdjustDelta('0');
                          setAdjustNotes('');
                        }}
                        className="btn"
                      >
                        <SlidersHorizontal size={18} strokeWidth={1.75} />
                        <span>Adjust</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adjustRow && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adjustMutation.mutate({
                branchId: adjustRow.branchId || activeBranchId,
                variantId: adjustRow.variantId?.id || adjustRow.variantId,
                productId: adjustRow.productId?.id || adjustRow.productId,
                quantityDelta: Number(adjustDelta),
                type: 'adjustment',
                notes: adjustNotes.trim() || undefined,
              });
            }}
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Adjust Stock — {adjustRow.variantId?.sku}</h2>
              <button
                type="button"
                onClick={() => setAdjustRow(null)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            {formError && <div className="text-sm text-[var(--danger)]">{formError}</div>}
            <div className="caption">Current quantity: {adjustRow.quantity}</div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Quantity Change (+ to add, - to deduct)
              </label>
              <input
                type="number"
                required
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
                className="input amount"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Reason / Notes</label>
              <input
                type="text"
                value={adjustNotes}
                onChange={(e) => setAdjustNotes(e.target.value)}
                placeholder="Physical stock audit / damage"
                className="input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAdjustRow(null)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={adjustMutation.isPending} className="btn btn-primary">
                {adjustMutation.isPending ? 'Saving...' : 'Apply'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
