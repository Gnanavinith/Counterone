import React from 'react';

const CATEGORIES = [
  'All (142)',
  "Men's (54)",
  "Women's (48)",
  "Kids' (22)",
  'Footwear (12)',
  'Accessories (6)',
];

export default function ProductSearch({
  query,
  onQueryChange,
  activeCategory,
  onCategoryChange,
  products,
  selectedProductId,
  onSelectProduct,
}) {
  return (
    <div className="flex h-full flex-col rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
      {/* Search + Scan */}
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search name, SKU, or scan barcode [F1]..."
          className="h-[44px] flex-1 rounded-control border border-gs-border bg-gs-surface px-3.5 text-[13px] text-gs-heading placeholder:text-gs-muted focus:border-gs-bright focus:outline-none focus:ring-2 focus:ring-gs-bright/20"
        />
        <button
          type="button"
          className="h-[44px] shrink-0 rounded-control bg-gs-royal px-3.5 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Scan [F2]
        </button>
      </div>

      {/* Category Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                active
                  ? 'bg-gs-royal text-white'
                  : 'border border-gs-border bg-gs-surface text-gs-body hover:bg-gs-bg'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2">
        {products.map((product) => {
          const isSelected = product.id === selectedProductId;
          const lowStock = product.stock <= 10;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className={`flex flex-col rounded-card-sm border p-3 text-left transition-all ${
                isSelected
                  ? 'border-gs-royal bg-gs-primary-light/40 ring-1 ring-gs-royal'
                  : 'border-gs-border bg-gs-surface hover:border-gs-bright'
              }`}
            >
              <div className="mb-2.5 flex h-24 w-full items-center justify-center rounded-control bg-gs-bg text-[12px] font-medium text-gs-muted">
                {product.tag}
              </div>
              <div className="truncate text-[13px] font-semibold text-gs-heading">
                {product.name}
              </div>
              <div className="text-[11px] text-gs-muted">SKU: {product.sku}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="tabular-nums text-[14px] font-bold text-gs-heading">
                  ₹{product.price.toFixed(2)}
                </span>
                <span
                  className={`tabular-nums text-[11px] font-medium ${
                    lowStock ? 'text-gs-warning' : 'text-gs-success'
                  }`}
                >
                  {product.stock} available
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
