import React from 'react';

const STOCK_BADGE = {
  'In Stock': 'bg-gs-success-light text-gs-success',
  'Low Stock': 'bg-gs-warning-light text-gs-warning',
  'Out of Stock': 'bg-gs-danger-light text-gs-danger',
};

export default function ProductTable({ products, onEdit, onDelete, onBarcode }) {
  return (
    <div className="overflow-hidden rounded-card border border-gs-border bg-gs-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gs-border bg-gs-bg/50 text-[12px] font-semibold uppercase tracking-wider text-gs-muted">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU / Barcode</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Variants</th>
              <th className="px-4 py-3 text-right">Purchase Price</th>
              <th className="px-4 py-3 text-right">Selling Price</th>
              <th className="px-4 py-3 text-right">Total Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gs-border text-[13px] text-gs-body">
            {products.map((p) => {
              const stockLabel =
                p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock';
              return (
                <tr key={p.id} className="hover:bg-gs-bg/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-gs-border bg-gs-bg text-[10px] font-bold text-gs-navy">
                        {p.tag}
                      </div>
                      <span className="font-semibold text-gs-heading">{p.name}</span>
                    </div>
                  </td>
                  <td className="tabular-nums px-4 py-3">
                    <div className="font-medium text-gs-heading">{p.sku}</div>
                    <div className="text-[11px] text-gs-muted">{p.barcode}</div>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">{p.brand}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gs-heading">{p.variants} Variants</div>
                    <div className="text-[11px] text-gs-muted">{p.variantHint}</div>
                  </td>
                  <td className="tabular-nums px-4 py-3 text-right">
                    ₹{p.purchasePrice.toFixed(2)}
                  </td>
                  <td className="tabular-nums px-4 py-3 text-right font-semibold text-gs-heading">
                    ₹{p.sellingPrice.toFixed(2)}
                  </td>
                  <td className="tabular-nums px-4 py-3 text-right">
                    <div className="font-semibold text-gs-heading">{p.stock} pcs</div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${STOCK_BADGE[stockLabel]}`}
                    >
                      {stockLabel}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-md px-2.5 py-0.5 text-[12px] font-medium ${
                        p.status === 'Active'
                          ? 'bg-gs-success-light text-gs-success'
                          : 'bg-gs-bg text-gs-muted'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onBarcode?.(p)}
                        className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                      >
                        Barcode
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit?.(p)}
                        className="rounded border border-gs-border px-2 py-1 text-[11px] font-medium text-gs-heading hover:bg-gs-bg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(p)}
                        className="rounded border border-gs-danger/30 px-2 py-1 text-[11px] font-medium text-gs-danger hover:bg-gs-danger-light"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gs-border px-4 py-3 text-[12px] text-gs-muted">
        <span className="tabular-nums">Showing 1–{products.length} of 4,120 products</span>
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
