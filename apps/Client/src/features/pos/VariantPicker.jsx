import React, { useState } from 'react';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const COLORS = [
  { name: 'Navy Blue', hex: '#172554' },
  { name: 'Charcoal', hex: '#374151' },
  { name: 'Olive', hex: '#4D7C0F' },
  { name: 'White', hex: '#F9FAFB' },
];

export default function VariantPicker({ product, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const subtotal = (product.price * qty).toFixed(2);

  return (
    <div className="flex h-full flex-col justify-between rounded-card border border-gs-border bg-gs-surface p-4 shadow-card">
      <div>
        <h2 className="text-[16px] font-semibold text-gs-heading">Variant &amp; Stock Selection</h2>

        {/* Selected Product Summary */}
        <div className="mt-3 flex items-center gap-3 rounded-control border border-gs-border bg-gs-bg p-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-control bg-gs-surface text-[11px] font-semibold text-gs-navy border border-gs-border">
            {product.tag}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-semibold text-gs-heading">{product.name}</div>
            <div className="text-[11px] text-gs-muted">SKU: {product.sku}</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="tabular-nums text-[16px] font-bold text-gs-heading">
                ₹{product.price.toFixed(2)}
              </span>
              <span className="tabular-nums text-[12px] text-gs-muted line-through">
                MRP ₹{product.mrp.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Size Selection */}
        <div className="mt-4">
          <div className="mb-2 text-[12px] font-medium text-gs-heading">Size</div>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`h-9 min-w-[44px] rounded-control border px-2.5 text-[12px] font-semibold transition-colors ${
                    active
                      ? 'border-gs-royal bg-gs-primary-light text-gs-royal'
                      : 'border-gs-border bg-gs-surface text-gs-heading hover:bg-gs-bg'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Colour Selection */}
        <div className="mt-4">
          <div className="mb-2 text-[12px] font-medium text-gs-heading">
            Colour: <span className="text-gs-body">{selectedColor.name}</span>
          </div>
          <div className="flex items-center gap-2.5">
            {COLORS.map((c) => {
              const active = selectedColor.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  aria-label={c.name}
                  className={`h-7 w-7 rounded-full border-2 ${
                    active ? 'border-gs-royal ring-2 ring-gs-royal/30' : 'border-gs-border'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Available Stock */}
        <div className="mt-4 rounded-control bg-gs-bg p-3">
          <div className="text-[12px] font-semibold text-gs-heading">
            Total Available Stock: {product.stock} Units
          </div>
          <div className="tabular-nums mt-1 text-[11px] text-gs-muted">
            XS: 2 · S: 6 · M: 18 · L: 14 · XL: 2
          </div>
        </div>

        {/* Quantity */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] font-medium text-gs-heading">Quantity</div>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-control border border-gs-border bg-gs-surface text-[16px] font-semibold text-gs-heading hover:bg-gs-bg"
              >
                −
              </button>
              <span className="tabular-nums w-8 text-center text-[14px] font-semibold text-gs-heading">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-control border border-gs-border bg-gs-surface text-[16px] font-semibold text-gs-heading hover:bg-gs-bg"
              >
                +
              </button>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[12px] text-gs-muted">Line Subtotal</div>
            <div className="tabular-nums text-[18px] font-bold text-gs-heading">₹{subtotal}</div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onAddToCart({
            product,
            size: selectedSize,
            color: selectedColor.name,
            qty,
          });
          setQty(1);
        }}
        className="mt-5 h-[44px] w-full rounded-control bg-gs-royal text-[14px] font-semibold text-white hover:bg-[#1D4ED8]"
      >
        Add to Cart (F3)
      </button>
    </div>
  );
}
