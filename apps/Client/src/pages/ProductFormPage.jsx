import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { fromPaise, toPaise } from '@/shared/utils/format.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '28', '30', '32', '34', '36'];
const QUICK_COLORS = ['Navy', 'Black', 'White', 'Olive', 'Maroon', 'Indigo'];

function makeVariantRow(overrides = {}) {
  return {
    id: overrides.id || undefined,
    sku: overrides.sku || '',
    barcode: overrides.barcode || '',
    size: overrides.size || 'M',
    color: overrides.color || 'Navy',
    unit: overrides.unit || 'pcs',
    mrpRupees: overrides.mrpRupees ?? '999.00',
    sellingRupees: overrides.sellingRupees ?? '899.00',
    wholesaleRupees: overrides.wholesaleRupees ?? '720.00',
    minWholesaleQty: overrides.minWholesaleQty ?? '5',
    costRupees: overrides.costRupees ?? '450.00',
    initialStock: overrides.initialStock ?? '10',
  };
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const business = useAuthStore((s) => s.business);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');
  const [hsnCode, setHsnCode] = useState('610510');
  const [gstRatePercent, setGstRatePercent] = useState('5');
  const [unit, setUnit] = useState('pcs');
  const [season, setSeason] = useState('');
  const [selectedSizes, setSelectedSizes] = useState(['M', 'L']);
  const [selectedColors, setSelectedColors] = useState(['Navy']);
  const [variants, setVariants] = useState([makeVariantRow({ sku: 'ITEM-NV-M' })]);
  const [formError, setFormError] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['products', 'categories'],
    queryFn: () => apiClient.get('/products/categories'),
  });

  const brandsQuery = useQuery({
    queryKey: ['products', 'brands'],
    queryFn: () => apiClient.get('/products/brands'),
  });

  const detailQuery = useQuery({
    queryKey: ['products', id],
    queryFn: () => apiClient.get(`/products/${id}`),
    enabled: isEdit,
  });

  useEffect(() => {
    if (detailQuery.data?.data) {
      const { product, variants: loaded } = detailQuery.data.data;
      setName(product.name || '');
      setDescription(product.description || '');
      setCategoryId(product.categoryId?.id || product.categoryId || '');
      setBrandId(product.brandId?.id || product.brandId || '');
      setHsnCode(product.hsnCode || '');
      setGstRatePercent(String(product.gstRatePercent ?? 5));
      setUnit(product.unit || 'pcs');
      setSeason(product.season || '');
      if (loaded?.length) {
        setVariants(
          loaded.map((v) =>
            makeVariantRow({
              id: v.id,
              sku: v.sku,
              barcode: v.barcode || '',
              size: v.size,
              color: v.color,
              unit: v.unit || product.unit || 'pcs',
              mrpRupees: fromPaise(v.mrpPaise),
              sellingRupees: fromPaise(v.sellingPricePaise),
              wholesaleRupees: fromPaise(v.wholesalePricePaise || v.sellingPricePaise),
              minWholesaleQty: String(v.minWholesaleQty || 1),
              costRupees: fromPaise(v.costPricePaise || 0),
              initialStock: String(v.stockQty ?? 0),
            })
          )
        );
      }
    }
  }, [detailQuery.data]);

  const addCatMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/products/categories', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['products', 'categories'] });
      if (res.data?.category?.id) setCategoryId(res.data.category.id);
      setNewCatName('');
    },
  });

  const addBrandMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/products/brands', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['products', 'brands'] });
      if (res.data?.brand?.id) setBrandId(res.data.brand.id);
      setNewBrandName('');
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? apiClient.patch(`/products/${id}`, payload) : apiClient.post('/products', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/products');
    },
    onError: (err) => {
      setFormError(err?.message || 'Could not save product');
    },
  });

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const generateMatrix = () => {
    if (!selectedSizes.length || !selectedColors.length) return;
    const prefix =
      (name || 'ITEM')
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 4)
        .toUpperCase() || 'ITEM';
    const rows = [];
    for (const color of selectedColors) {
      for (const size of selectedSizes) {
        const cCode = color.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
        rows.push(
          makeVariantRow({
            sku: `${prefix}-${cCode}-${size}`.toUpperCase(),
            size,
            color,
            unit,
          })
        );
      }
    }
    setVariants(rows);
  };

  const updateVariant = (idx, field, value) => {
    setVariants((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!variants.length) {
      setFormError('At least one variant is required.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      categoryId: categoryId || undefined,
      brandId: brandId || undefined,
      hsnCode: hsnCode.trim() || undefined,
      gstRatePercent: Number(gstRatePercent) || 5,
      unit,
      season: season.trim() || undefined,
      branchId: branchId || undefined,
      variants: variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        sku: v.sku.trim().toUpperCase(),
        barcode: v.barcode.trim(),
        size: v.size.trim(),
        color: v.color.trim(),
        unit: v.unit || unit,
        mrpPaise: toPaise(v.mrpRupees),
        sellingPricePaise: toPaise(v.sellingRupees),
        wholesalePricePaise: toPaise(v.wholesaleRupees),
        minWholesaleQty: Math.max(1, Math.round(Number(v.minWholesaleQty) || 1)),
        costPricePaise: toPaise(v.costRupees),
        initialStock: Math.max(0, Math.round(Number(v.initialStock) || 0)),
      })),
    };

    saveMutation.mutate(payload);
  };

  const categories = categoriesQuery.data?.data?.categories || [];
  const brands = brandsQuery.data?.data?.brands || [];
  const isGarments =
    !business?.businessType ||
    business.businessType.toLowerCase().includes('garment') ||
    business.businessType.toLowerCase().includes('retail');

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Product' : 'New Product'}
      actions={
        <Link to="/products" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back</span>
        </Link>
      }
    >
      {isEdit && detailQuery.isLoading ? (
        <SkeletonTable rows={5} cols={4} />
      ) : isEdit && detailQuery.isError ? (
        <ErrorState
          title="Could not load product"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 px-4 py-3 text-sm text-[var(--danger)]"
            >
              <AlertCircle size={18} strokeWidth={1.75} />
              <span>{formError}</span>
            </div>
          )}

          <div className="card space-y-4">
            <h2 className="h3">Product Details</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Classic Cotton Polo Shirt"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">HSN Code</label>
                <input
                  type="text"
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  placeholder="610510"
                  className="input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Category</label>
                <div className="flex gap-2">
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="input"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-1.5 flex gap-1">
                  <input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category"
                    className="input h-9 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!newCatName.trim()}
                    onClick={() => addCatMutation.mutate({ name: newCatName.trim() })}
                    className="btn h-9 px-2 text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Brand</label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="input"
                >
                  <option value="">Select brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <div className="mt-1.5 flex gap-1">
                  <input
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="New brand"
                    className="input h-9 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!newBrandName.trim()}
                    onClick={() => addBrandMutation.mutate({ name: newBrandName.trim() })}
                    className="btn h-9 px-2 text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="input">
                    <option value="pcs">pcs</option>
                    <option value="box">box</option>
                    <option value="kg">kg</option>
                    <option value="metre">metre</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Default GST %</label>
                  <select
                    value={gstRatePercent}
                    onChange={(e) => setGstRatePercent(e.target.value)}
                    className="input"
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input"
                />
              </div>

              {isGarments && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Season</label>
                  <input
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="Summer / Festive"
                    className="input"
                  />
                </div>
              )}
            </div>
          </div>

          {!isEdit && (
            <div className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="h3">Size &amp; Colour Matrix Generator</h2>
                <button type="button" onClick={generateMatrix} className="btn">
                  Generate {selectedSizes.length * selectedColors.length} Variants
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="caption mb-2">Sizes</div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleItem(selectedSizes, setSelectedSizes, s)}
                        className={`btn ${selectedSizes.includes(s) ? 'btn-primary' : ''}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="caption mb-2">Colours</div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleItem(selectedColors, setSelectedColors, c)}
                        className={`btn ${selectedColors.includes(c) ? 'btn-primary' : ''}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="h3">Variants ({variants.length})</h2>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, makeVariantRow({ unit })])}
                className="btn"
              >
                <Plus size={18} strokeWidth={1.75} />
                <span>Add Row</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>SKU *</th>
                    <th>Barcode</th>
                    <th>Size *</th>
                    <th>Colour *</th>
                    <th className="amount">MRP (₹)</th>
                    <th className="amount">Retail (₹)</th>
                    <th className="amount">Wholesale (₹)</th>
                    <th className="amount">Min WS Qty</th>
                    <th className="amount">Cost (₹)</th>
                    {!isEdit && <th className="amount">Stock</th>}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v, idx) => (
                    <tr key={v.id || idx}>
                      <td>
                        <input
                          required
                          value={v.sku}
                          onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                          className="input min-w-[120px]"
                        />
                      </td>
                      <td>
                        <input
                          value={v.barcode}
                          onChange={(e) => updateVariant(idx, 'barcode', e.target.value)}
                          className="input min-w-[110px]"
                        />
                      </td>
                      <td>
                        <input
                          required
                          value={v.size}
                          onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                          className="input min-w-[68px]"
                        />
                      </td>
                      <td>
                        <input
                          required
                          value={v.color}
                          onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                          className="input min-w-[90px]"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={v.mrpRupees}
                          onChange={(e) => updateVariant(idx, 'mrpRupees', e.target.value)}
                          className="input amount min-w-[90px]"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={v.sellingRupees}
                          onChange={(e) => updateVariant(idx, 'sellingRupees', e.target.value)}
                          className="input amount min-w-[90px]"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={v.wholesaleRupees}
                          onChange={(e) => updateVariant(idx, 'wholesaleRupees', e.target.value)}
                          className="input amount min-w-[90px]"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          value={v.minWholesaleQty}
                          onChange={(e) => updateVariant(idx, 'minWholesaleQty', e.target.value)}
                          className="input amount min-w-[70px]"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={v.costRupees}
                          onChange={(e) => updateVariant(idx, 'costRupees', e.target.value)}
                          className="input amount min-w-[90px]"
                        />
                      </td>
                      {!isEdit && (
                        <td>
                          <input
                            type="number"
                            min="0"
                            value={v.initialStock}
                            onChange={(e) => updateVariant(idx, 'initialStock', e.target.value)}
                            className="input amount min-w-[75px]"
                          />
                        </td>
                      )}
                      <td>
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                            className="btn btn-danger"
                          >
                            <Trash2 size={18} strokeWidth={1.75} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Link to="/products" className="btn">
              Cancel
            </Link>
            <button type="submit" disabled={saveMutation.isPending} className="btn btn-primary">
              <Save size={18} strokeWidth={1.75} />
              <span>{saveMutation.isPending ? 'Saving...' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
