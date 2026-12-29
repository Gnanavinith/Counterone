import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit3 } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR } from '@/shared/utils/format.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { PERMISSIONS, ROLES, hasPermission } from '@/shared/constants/rbac.js';
import { ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const canWrite = hasPermission(user?.role, PERMISSIONS.PRODUCT_WRITE);
  const hideCost = user?.role === ROLES.CASHIER;

  const detailQuery = useQuery({
    queryKey: ['products', id, branchId],
    queryFn: () =>
      apiClient.get(`/products/${id}`, { params: branchId ? { branchId } : {} }),
  });

  const product = detailQuery.data?.data?.product;
  const variants = detailQuery.data?.data?.variants || [];

  return (
    <DashboardLayout
      title={product?.name || 'Product Detail'}
      actions={
        canWrite && product ? (
          <Link to={`/products/${product.id}/edit`} className="btn btn-primary">
            <Edit3 size={18} strokeWidth={1.75} />
            <span>Edit</span>
          </Link>
        ) : null
      }
    >
      <div className="mb-4">
        <Link to="/products" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Products</span>
        </Link>
      </div>
      {detailQuery.isLoading ? (
        <div className="space-y-4">
          <SkeletonCards count={3} />
          <SkeletonTable rows={5} cols={7} />
        </div>
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load product"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card">
              <div className="caption">HSN Code</div>
              <div className="h2 mt-1">{product?.hsnCode || '—'}</div>
            </div>
            <div className="card">
              <div className="caption">Default GST</div>
              <div className="h2 mt-1">{product?.gstRatePercent ?? 5}%</div>
            </div>
            <div className="card">
              <div className="caption">Total Stock</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {variants.reduce((sum, v) => sum + (v.stockQty || 0), 0)}
              </div>
            </div>
          </div>

          {product?.description && (
            <div className="card">
              <div className="caption">Description</div>
              <p className="body mt-1">{product.description}</p>
            </div>
          )}

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Size &amp; Colour Variants</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Barcode</th>
                  <th>Variant / Attributes</th>
                  <th className="amount">MRP</th>
                  <th className="amount">Selling</th>
                  {!hideCost && <th className="amount">Cost</th>}
                  <th className="amount">Stock</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr key={v.id}>
                    <td className="font-medium">{v.sku}</td>
                    <td className="caption">{v.barcode || '—'}</td>
                    <td>
                      {[
                        v.size,
                        v.color,
                        ...Object.entries(v.attributes || {})
                          .filter(([, val]) => val)
                          .map(([k, val]) => `${k}: ${val}`),
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Single item'}
                    </td>
                    <td className="amount">{formatINR(v.mrpPaise)}</td>
                    <td className="amount">{formatINR(v.sellingPricePaise)}</td>
                    {!hideCost && <td className="amount">{formatINR(v.costPricePaise || 0)}</td>}
                    <td className={`amount ${(v.stockQty || 0) <= 5 ? 'text-[var(--danger)]' : ''}`}>
                      {v.stockQty || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
