import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FileSpreadsheet, Plus, Printer, Search, Shirt, Trash2, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR } from '@/shared/utils/format.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function ProductsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const [search, setSearch] = useState('');
  const [labelProduct, setLabelProduct] = useState(null);

  const canWrite = hasPermission(user?.role, PERMISSIONS.PRODUCT_WRITE);

  const productsQuery = useQuery({
    queryKey: ['products', { search, branchId }],
    queryFn: () =>
      apiClient.get('/products', {
        params: {
          search: search.trim() || undefined,
          branchId: branchId || undefined,
          limit: 50,
        },
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  const products = productsQuery.data?.data?.products || [];

  return (
    <DashboardLayout
      title="Products"
      actions={
        canWrite ? (
          <button type="button" onClick={() => navigate('/products/new')} className="btn btn-primary">
            <Plus size={18} strokeWidth={1.75} />
            <span>Add Product</span>
          </button>
        ) : null
      }
    >
      <div className="space-y-4">
        <div className="card flex flex-wrap items-center gap-3">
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
              placeholder="Search by product name, SKU, barcode, or HSN..."
              className="input pl-10"
            />
          </div>
          {canWrite && (
            <Link to="/products/import" className="btn">
              <FileSpreadsheet size={18} strokeWidth={1.75} />
              <span>Import Excel</span>
            </Link>
          )}
        </div>

        {productsQuery.isLoading ? (
          <SkeletonTable rows={6} cols={7} />
        ) : productsQuery.isError ? (
          <ErrorState
            title="Could not load products"
            message={productsQuery.error?.message}
            onRetry={() => productsQuery.refetch()}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Shirt}
            title="No products found"
            description={
              search
                ? 'Try a different product name, SKU, or barcode.'
                : 'Add your first garment product and variants.'
            }
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>HSN / GST</th>
                  <th>Variants</th>
                  <th className="amount">Retail</th>
                  <th className="amount">Wholesale</th>
                  <th className="amount">Stock</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const first = product.variants?.[0];
                  const sizes = [...new Set((product.variants || []).map((v) => v.size).filter(Boolean))].join(', ');
                  const colors = [...new Set((product.variants || []).map((v) => v.color).filter(Boolean))].join(', ');
                  const attrPreview = (product.variants || [])
                    .flatMap((v) =>
                      Object.entries(v.attributes || {})
                        .filter(([, val]) => val)
                        .map(([k, val]) => `${k}: ${val}`)
                    )
                    .slice(0, 3)
                    .join(', ');
                  const variantSummary =
                    product.productType === 'single'
                      ? 'Single item'
                      : [sizes, colors, attrPreview].filter(Boolean).join(' · ') || '—';
                  return (
                    <tr key={product.id}>
                      <td>
                        <Link
                          to={`/products/${product.id}`}
                          className="font-semibold hover:text-[var(--primary)]"
                        >
                          {product.name}
                        </Link>
                        <div className="caption">
                          {product.categoryId?.name || 'Uncategorized'}
                          {product.brandId?.name ? ` · ${product.brandId.name}` : ''}
                        </div>
                      </td>
                      <td>
                        <div>{product.hsnCode || '—'}</div>
                        <div className="caption">{product.gstRatePercent ?? 5}% GST</div>
                      </td>
                      <td>
                        <div>{product.variants?.length || 0} variants</div>
                        <div className="caption truncate max-w-[180px]">{variantSummary}</div>
                      </td>
                      <td className="amount">{first ? formatINR(first.sellingPricePaise) : '—'}</td>
                      <td className="amount">
                        {first ? formatINR(first.wholesalePricePaise || first.sellingPricePaise) : '—'}
                      </td>
                      <td
                        className={`amount ${
                          (product.totalStock || 0) <= 5 ? 'text-[var(--danger)]' : ''
                        }`}
                      >
                        {product.totalStock || 0}
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setLabelProduct(product)}
                            aria-label="Print barcode labels"
                            className="btn"
                          >
                            <Printer size={18} strokeWidth={1.75} />
                          </button>
                          {canWrite && (
                            <>
                              <Link to={`/products/${product.id}/edit`} className="btn">
                                Edit
                              </Link>
                              <button
                                type="button"
                                aria-label={`Delete ${product.name}`}
                                disabled={deleteMutation.isPending}
                                onClick={() => deleteMutation.mutate(product.id)}
                                className="btn btn-danger"
                              >
                                <Trash2 size={18} strokeWidth={1.75} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Barcode Labels Print Modal */}
      {labelProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="card w-full max-w-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Barcode Labels — {labelProduct.name}</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()} className="btn btn-primary">
                  <Printer size={18} strokeWidth={1.75} />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLabelProduct(null)}
                  aria-label="Close"
                  className="btn"
                >
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <div className="receipt grid grid-cols-2 gap-3">
              {(labelProduct.variants || []).map((v) => (
                <div
                  key={v.id}
                  className="rounded-lg border border-dashed border-[var(--border)] p-3 text-center text-xs"
                >
                  <div className="font-bold">{labelProduct.name}</div>
                  <div>
                    {v.size} · {v.color}
                  </div>
                  <div className="my-1 font-mono tracking-widest">
                    ||| {v.barcode || v.sku} |||
                  </div>
                  <div className="font-semibold">
                    MRP {formatINR(v.mrpPaise)} · Sale {formatINR(v.sellingPricePaise)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
