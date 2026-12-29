import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus, Truck, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function PurchasesPage() {
  const user = useAuthStore((s) => s.user);
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const activeBranchId = selectedBranchId || branches[0]?.id || '';
  const canWrite = hasPermission(user?.role, PERMISSIONS.PURCHASE_WRITE);
  const canPay = hasPermission(user?.role, PERMISSIONS.SUPPLIER_PAYMENT);

  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [purchaseInvoiceNo, setPurchaseInvoiceNo] = useState('');
  const [purchasePaidRupees, setPurchasePaidRupees] = useState('0');
  const [purchaseVariantId, setPurchaseVariantId] = useState('');
  const [purchaseQty, setPurchaseQty] = useState('10');
  const [purchaseCostRupees, setPurchaseCostRupees] = useState('450');
  const [formError, setFormError] = useState('');

  const purchasesQuery = useQuery({
    queryKey: ['purchases', selectedBranchId],
    queryFn: () =>
      apiClient.get('/purchases', {
        params: selectedBranchId ? { branchId: selectedBranchId } : {},
      }),
  });

  const suppliersQuery = useQuery({
    queryKey: ['suppliers', 'active'],
    queryFn: () => apiClient.get('/suppliers', { params: { status: 'active' } }),
    enabled: purchaseOpen,
  });

  const variantsLookupQuery = useQuery({
    queryKey: ['products', 'lookup', 'all', activeBranchId],
    queryFn: () => apiClient.get('/products/lookup', { params: { branchId: activeBranchId } }),
    enabled: purchaseOpen,
  });

  const purchaseMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/purchases', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setPurchaseOpen(false);
      setPurchaseInvoiceNo('');
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Could not save purchase'),
  });

  const purchases = purchasesQuery.data?.data?.purchases || [];
  const suppliers = suppliersQuery.data?.data?.suppliers || [];
  const allVariants = variantsLookupQuery.data?.data?.items || [];

  const openModal = () => {
    setFormError('');
    setPurchaseOpen(true);
  };

  return (
    <DashboardLayout
      title="Purchases"
      actions={
        canWrite ? (
          <button type="button" onClick={openModal} className="btn btn-primary">
            <Plus size={18} strokeWidth={1.75} />
            <span>New Purchase</span>
          </button>
        ) : null
      }
    >
      {purchasesQuery.isLoading ? (
        <SkeletonTable rows={6} cols={6} />
      ) : purchasesQuery.isError ? (
        <ErrorState
          title="Could not load purchases"
          message={purchasesQuery.error?.message}
          onRetry={() => purchasesQuery.refetch()}
        />
      ) : purchases.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No purchases yet"
          description="Record a supplier purchase (GRN) to add stock and update cost price."
          action={
            canWrite ? (
              <button type="button" onClick={openModal} className="btn btn-primary">
                <Plus size={18} strokeWidth={1.75} />
                <span>New Purchase</span>
              </button>
            ) : null
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Supplier</th>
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
                  <td>
                    {p.supplierId?.id ? (
                      <Link
                        to={`/purchasing/suppliers/${p.supplierId.id}`}
                        className="hover:text-[var(--primary)]"
                      >
                        {p.supplierId.name}
                      </Link>
                    ) : (
                      p.supplierId?.name || 'Supplier'
                    )}
                  </td>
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
        </div>
      )}

      {purchaseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const chosenVariant = allVariants.find((v) => v.variantId === purchaseVariantId);
              if (!chosenVariant) {
                setFormError('Select a product variant.');
                return;
              }
              purchaseMutation.mutate({
                branchId: activeBranchId,
                supplierId,
                purchaseInvoiceNo: purchaseInvoiceNo.trim(),
                paidPaise: canPay ? toPaise(purchasePaidRupees) : 0,
                items: [
                  {
                    productId: chosenVariant.productId,
                    variantId: chosenVariant.variantId,
                    qty: Number(purchaseQty) || 1,
                    costPricePaise: toPaise(purchaseCostRupees),
                    gstRatePercent: chosenVariant.gstRatePercent ?? 5,
                  },
                ],
              });
            }}
            className="card w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">New Purchase</h2>
              <button
                type="button"
                onClick={() => setPurchaseOpen(false)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            {formError && <div className="text-sm text-[var(--danger)]">{formError}</div>}
            <div>
              <label className="mb-1 block text-sm font-medium">Supplier *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="input"
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.phone})
                  </option>
                ))}
              </select>
              {suppliers.length === 0 && (
                <p className="caption mt-1">
                  No active suppliers found.{' '}
                  <Link to="/purchasing/suppliers" className="underline">
                    Add a supplier first
                  </Link>
                  .
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={canPay ? '' : 'col-span-2'}>
                <label className="mb-1 block text-sm font-medium">Supplier Invoice # *</label>
                <input
                  required
                  value={purchaseInvoiceNo}
                  onChange={(e) => setPurchaseInvoiceNo(e.target.value)}
                  placeholder="SUP-2026-01"
                  className="input"
                />
              </div>
              {canPay && (
                <div>
                  <label className="mb-1 block text-sm font-medium">Amount Paid (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={purchasePaidRupees}
                    onChange={(e) => setPurchasePaidRupees(e.target.value)}
                    className="input amount"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Product Variant *</label>
              <select
                required
                value={purchaseVariantId}
                onChange={(e) => setPurchaseVariantId(e.target.value)}
                className="input"
              >
                <option value="">Select variant</option>
                {allVariants.map((v) => (
                  <option key={v.variantId} value={v.variantId}>
                    {v.productName} — {v.size} / {v.color} ({v.sku})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Quantity *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={purchaseQty}
                  onChange={(e) => setPurchaseQty(e.target.value)}
                  className="input amount"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Unit Cost (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={purchaseCostRupees}
                  onChange={(e) => setPurchaseCostRupees(e.target.value)}
                  className="input amount"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPurchaseOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={purchaseMutation.isPending} className="btn btn-primary">
                {purchaseMutation.isPending ? 'Saving...' : 'Save Purchase'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
