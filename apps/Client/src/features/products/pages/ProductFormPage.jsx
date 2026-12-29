import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, CheckCircle2, Plus, Save, Trash2, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { fromPaise, toPaise } from '@/shared/utils/format.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

const SIZE_GROUPS = [
  { key: 'letter', label: 'Letter (XS–3XL)', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] },
  { key: 'waist', label: 'Waist (28–36)', sizes: ['28', '30', '32', '34', '36'] },
  { key: 'free', label: 'Free Size', sizes: ['Free Size'] },
  {
    key: 'kids',
    label: 'Kids',
    sizes: ['0-1Y', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-8Y', '8-10Y', '10-12Y'],
  },
  { key: 'custom', label: 'Custom', sizes: [] },
];

const QUICK_COLORS = ['Navy', 'Black', 'White', 'Olive', 'Maroon', 'Indigo'];

function makeVariantRow(overrides = {}) {
  return {
    id: overrides.id || undefined,
    sku: overrides.sku || '',
    barcode: overrides.barcode || '',
    size: overrides.size ?? '',
    color: overrides.color ?? '',
    attributes: overrides.attributes || {},
    unit: overrides.unit || 'pcs',
    mrpRupees: overrides.mrpRupees ?? '0.00',
    sellingRupees: overrides.sellingRupees ?? '0.00',
    wholesaleRupees: overrides.wholesaleRupees ?? '0.00',
    minWholesaleQty: overrides.minWholesaleQty ?? '1',
    costRupees: overrides.costRupees ?? '0.00',
    initialStock: overrides.initialStock ?? '0',
  };
}

function buildSkuPrefix(name) {
  return (
    (name || 'ITEM')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 4)
      .toUpperCase() || 'ITEM'
  );
}

function buildSkuCode(val) {
  return String(val || '')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 4)
    .toUpperCase();
}

function includesIgnoreCase(list, value) {
  const target = value.trim().toLowerCase();
  return list.some((item) => item.trim().toLowerCase() === target);
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const business = useAuthStore((s) => s.business);

  const [productType, setProductType] = useState('size_color');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [gstRatePercent, setGstRatePercent] = useState('5');
  const [unit, setUnit] = useState('pcs');
  const [season, setSeason] = useState('');

  // Size & Colour matrix state
  const [sizeGroup, setSizeGroup] = useState('letter');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [sizeInput, setSizeInput] = useState('');
  const [colorInput, setColorInput] = useState('');
  const [sessionCustomSizes, setSessionCustomSizes] = useState([]);

  // Custom attributes (up to 2)
  const [attrNames, setAttrNames] = useState(['Weight']);
  const [attrValues, setAttrValues] = useState([[], []]);
  const [attrInputs, setAttrInputs] = useState(['', '']);

  const [variants, setVariants] = useState([makeVariantRow({ size: 'M', color: '' })]);
  const [formError, setFormError] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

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

  const categories = categoriesQuery.data?.data?.categories || [];
  const brands = brandsQuery.data?.data?.brands || [];
  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId) || null,
    [categories, categoryId]
  );

  // Combine saved custom sizes from category + any added in this form session
  const categoryCustomSizes = useMemo(() => {
    const merged = [];
    const seen = new Set();
    for (const s of [...(selectedCategory?.customSizes || []), ...sessionCustomSizes]) {
      const clean = String(s || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(clean);
      }
    }
    return merged;
  }, [selectedCategory, sessionCustomSizes]);

  const activeGroupSizes = useMemo(() => {
    if (sizeGroup === 'custom') return categoryCustomSizes;
    return SIZE_GROUPS.find((g) => g.key === sizeGroup)?.sizes || [];
  }, [sizeGroup, categoryCustomSizes]);

  useEffect(() => {
    if (detailQuery.data?.data) {
      const { product, variants: loaded } = detailQuery.data.data;
      setProductType(product.productType || 'size_color');
      setName(product.name || '');
      setDescription(product.description || '');
      setCategoryId(product.categoryId?.id || product.categoryId || '');
      setBrandId(product.brandId?.id || product.brandId || '');
      setHsnCode(product.hsnCode || '');
      setGstRatePercent(String(product.gstRatePercent ?? 5));
      setUnit(product.unit || 'pcs');
      setSeason(product.season || '');

      const customAttrs = Array.isArray(product.customAttributes) ? product.customAttributes : [];
      if (customAttrs.length) {
        setAttrNames(customAttrs.slice(0, 2));
      }

      if (loaded?.length) {
        setVariants(
          loaded.map((v) =>
            makeVariantRow({
              id: v.id,
              sku: v.sku,
              barcode: v.barcode || '',
              size: v.size || '',
              color: v.color || '',
              attributes: v.attributes || {},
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
        const uniqueSizes = Array.from(new Set(loaded.map((v) => v.size).filter(Boolean)));
        const uniqueColors = Array.from(new Set(loaded.map((v) => v.color).filter(Boolean)));
        setSelectedSizes(uniqueSizes);
        setSelectedColors(uniqueColors);
      }
    }
  }, [detailQuery.data]);

  const handleCategoryChange = (nextCategoryId) => {
    setCategoryId(nextCategoryId);
    const cat = categories.find((c) => c.id === nextCategoryId);
    // Remember HSN per category (do not prefill otherwise)
    if (!isEdit) {
      setHsnCode(cat?.defaultHsnCode || '');
      setSessionCustomSizes([]);
    }
  };

  const handleProductTypeChange = (nextType) => {
    setProductType(nextType);
    setFormError('');
    if (nextType === 'single') {
      const first = variants[0] || makeVariantRow({ unit });
      setVariants([
        {
          ...first,
          size: '',
          color: '',
          attributes: {},
          sku: first.sku || buildSkuPrefix(name),
        },
      ]);
    } else if (nextType === 'custom') {
      if (!attrNames.length) setAttrNames(['Weight']);
      if (variants.length === 0) {
        setVariants([makeVariantRow({ unit, attributes: { [attrNames[0] || 'Attribute 1']: '' } })]);
      }
    } else if (variants.length === 0) {
      setVariants([makeVariantRow({ unit })]);
    }
  };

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
    mutationFn: ({ payload }) =>
      isEdit ? apiClient.patch(`/products/${id}`, payload) : apiClient.post('/products', payload),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'categories'] });
      if (variables.addAnother) {
        setSaveNotice(`Saved "${variables.payload.name}". Add your next product below.`);
        setName('');
        setDescription('');
        setSeason('');
        setSelectedSizes([]);
        setSelectedColors([]);
        setAttrValues([[], []]);
        setVariants([makeVariantRow({ unit })]);
        setFormError('');
      } else {
        navigate('/products');
      }
    },
    onError: (err) => {
      setFormError(err?.message || 'Could not save product');
    },
  });

  const toggleChip = (list, setList, value) => {
    const clean = String(value || '').trim();
    if (!clean) return;
    if (includesIgnoreCase(list, clean)) {
      setList(list.filter((x) => x.trim().toLowerCase() !== clean.toLowerCase()));
    } else {
      setList([...list, clean]);
    }
  };

  const handleAddSizeChip = () => {
    const clean = sizeInput.trim();
    if (!clean) return;
    if (!includesIgnoreCase(selectedSizes, clean)) {
      setSelectedSizes((prev) => [...prev, clean]);
    }
    if (!includesIgnoreCase(sessionCustomSizes, clean)) {
      setSessionCustomSizes((prev) => [...prev, clean]);
    }
    setSizeInput('');
  };

  const handleAddColorChip = () => {
    const clean = colorInput.trim();
    if (!clean) return;
    if (!includesIgnoreCase(selectedColors, clean)) {
      setSelectedColors((prev) => [...prev, clean]);
    }
    setColorInput('');
  };

  const handleAddCustomAttrValue = (attrIdx) => {
    const clean = (attrInputs[attrIdx] || '').trim();
    if (!clean) return;
    setAttrValues((prev) =>
      prev.map((list, idx) =>
        idx === attrIdx && !includesIgnoreCase(list, clean) ? [...list, clean] : list
      )
    );
    setAttrInputs((prev) => prev.map((v, idx) => (idx === attrIdx ? '' : v)));
  };

  const removeCustomAttrValue = (attrIdx, val) => {
    setAttrValues((prev) =>
      prev.map((list, idx) =>
        idx === attrIdx
          ? list.filter((x) => x.trim().toLowerCase() !== val.trim().toLowerCase())
          : list
      )
    );
  };

  // Non-destructive variant generation: keeps existing rows, prices, SKUs, and stock intact
  const generateSizeColorMatrix = () => {
    if (!selectedSizes.length && !selectedColors.length) {
      setFormError('Select or add at least one size or colour to generate variants.');
      return;
    }
    setFormError('');
    const prefix = buildSkuPrefix(name);
    const sizesList = selectedSizes.length ? selectedSizes : [''];
    const colorsList = selectedColors.length ? selectedColors : [''];

    setVariants((prev) => {
      // Drop untouched blank initial placeholder row if user hasn't typed SKU
      const base =
        prev.length === 1 && !prev[0].id && !prev[0].sku.trim() && Number(prev[0].sellingRupees || 0) === 0
          ? []
          : [...prev];

      const existingKeys = new Set(
        base.map(
          (row) =>
            `${String(row.size || '').trim().toLowerCase()}|${String(row.color || '')
              .trim()
              .toLowerCase()}`
        )
      );
      const existingSkus = new Set(base.map((row) => row.sku.trim().toUpperCase()).filter(Boolean));

      const additions = [];
      for (const color of colorsList) {
        for (const size of sizesList) {
          const key = `${size.trim().toLowerCase()}|${color.trim().toLowerCase()}`;
          if (existingKeys.has(key)) continue;
          existingKeys.add(key);

          const parts = [prefix, buildSkuCode(color), buildSkuCode(size)].filter(Boolean);
          let candidateSku = parts.join('-') || `${prefix}-${base.length + additions.length + 1}`;
          let suffix = 2;
          while (existingSkus.has(candidateSku)) {
            candidateSku = `${parts.join('-')}-${suffix++}`;
          }
          existingSkus.add(candidateSku);

          additions.push(
            makeVariantRow({
              sku: candidateSku,
              size,
              color,
              unit,
            })
          );
        }
      }
      return [...base, ...additions];
    });
  };

  const generateCustomMatrix = () => {
    const activeAttrs = attrNames
      .map((attrName, idx) => ({
        name: attrName.trim(),
        values: attrValues[idx] || [],
      }))
      .filter((a) => a.name && a.values.length > 0);

    if (!activeAttrs.length) {
      setFormError('Enter an attribute name and add at least one value.');
      return;
    }
    setFormError('');
    const prefix = buildSkuPrefix(name);

    const combinations =
      activeAttrs.length === 1
        ? activeAttrs[0].values.map((v) => ({ [activeAttrs[0].name]: v }))
        : activeAttrs[0].values.flatMap((v1) =>
            activeAttrs[1].values.map((v2) => ({
              [activeAttrs[0].name]: v1,
              [activeAttrs[1].name]: v2,
            }))
          );

    const normalizeAttrKey = (attrs) =>
      activeAttrs
        .map((a) => `${a.name.toLowerCase()}=${String(attrs?.[a.name] || '').trim().toLowerCase()}`)
        .join('|');

    setVariants((prev) => {
      const base =
        prev.length === 1 && !prev[0].id && !prev[0].sku.trim() && Number(prev[0].sellingRupees || 0) === 0
          ? []
          : [...prev];
      const existingKeys = new Set(base.map((row) => normalizeAttrKey(row.attributes)));
      const existingSkus = new Set(base.map((row) => row.sku.trim().toUpperCase()).filter(Boolean));

      const additions = [];
      for (const attrs of combinations) {
        const key = normalizeAttrKey(attrs);
        if (existingKeys.has(key)) continue;
        existingKeys.add(key);

        const attrParts = Object.values(attrs).map(buildSkuCode).filter(Boolean);
        let candidateSku = [prefix, ...attrParts].join('-');
        let suffix = 2;
        while (existingSkus.has(candidateSku)) {
          candidateSku = `${[prefix, ...attrParts].join('-')}-${suffix++}`;
        }
        existingSkus.add(candidateSku);

        additions.push(
          makeVariantRow({
            sku: candidateSku,
            size: '',
            color: '',
            attributes: attrs,
            unit,
          })
        );
      }
      return [...base, ...additions];
    });
  };

  const updateVariant = (idx, field, value) => {
    setVariants((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const updateVariantAttr = (idx, attrName, value) => {
    setVariants((prev) =>
      prev.map((row, i) =>
        i === idx ? { ...row, attributes: { ...(row.attributes || {}), [attrName]: value } } : row
      )
    );
  };

  const submitForm = (addAnother = false) => {
    setFormError('');
    setSaveNotice('');

    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    const activeVariants = productType === 'single' ? variants.slice(0, 1) : variants;
    if (!activeVariants.length) {
      setFormError('At least one item/variant row is required.');
      return;
    }

    for (const v of activeVariants) {
      if (!v.sku.trim()) {
        setFormError('Every row must have a SKU.');
        return;
      }
      if (productType === 'size_color' && !v.size.trim() && !v.color.trim()) {
        setFormError('Each Size & Colour variant needs at least a Size or a Colour.');
        return;
      }
    }

    const cleanCustomAttrs =
      productType === 'custom'
        ? attrNames.map((a) => a.trim()).filter(Boolean).slice(0, 2)
        : [];

    // Save any newly typed custom sizes under this category (excluding preset groups unless custom)
    const presetSizes = new Set(
      SIZE_GROUPS.filter((g) => g.key !== 'custom').flatMap((g) => g.sizes.map((s) => s.toLowerCase()))
    );
    const customSizesToSave =
      productType === 'size_color'
        ? Array.from(
            new Set([
              ...sessionCustomSizes,
              ...activeVariants
                .map((v) => v.size.trim())
                .filter((s) => s && !presetSizes.has(s.toLowerCase())),
            ])
          )
        : [];

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      productType,
      customAttributes: cleanCustomAttrs,
      customSizesToSave,
      categoryId: categoryId || undefined,
      brandId: brandId || undefined,
      hsnCode: hsnCode.trim(),
      gstRatePercent: Number(gstRatePercent) || 5,
      unit,
      season: season.trim() || undefined,
      branchId: branchId || undefined,
      variants: activeVariants.map((v) => {
        const sellingPaise = toPaise(v.sellingRupees);
        const mrpPaise = v.mrpRupees && Number(v.mrpRupees) > 0 ? toPaise(v.mrpRupees) : sellingPaise;
        return {
          ...(v.id ? { id: v.id } : {}),
          sku: v.sku.trim().toUpperCase(),
          barcode: v.barcode.trim(),
          size: productType === 'size_color' ? v.size.trim() : '',
          color: productType === 'size_color' ? v.color.trim() : '',
          attributes: productType === 'custom' ? v.attributes || {} : {},
          unit: v.unit || unit,
          mrpPaise,
          sellingPricePaise: sellingPaise,
          wholesalePricePaise:
            v.wholesaleRupees !== '' ? toPaise(v.wholesaleRupees) : sellingPaise,
          minWholesaleQty: Math.max(1, Math.round(Number(v.minWholesaleQty) || 1)),
          costPricePaise: toPaise(v.costRupees || 0),
          initialStock: Math.max(0, Math.round(Number(v.initialStock) || 0)),
        };
      }),
    };

    saveMutation.mutate({ payload, addAnother });
  };

  const isGarments =
    !business?.businessType ||
    business.businessType.toLowerCase().includes('garment') ||
    business.businessType.toLowerCase().includes('retail');

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Product' : 'New Product'}
      actions={
        <button
          type="button"
          disabled={saveMutation.isPending || (isEdit && detailQuery.isLoading)}
          onClick={() => submitForm(false)}
          className="btn btn-primary"
        >
          <Save size={18} strokeWidth={1.75} />
          <span>{saveMutation.isPending ? 'Saving...' : 'Save Product'}</span>
        </button>
      }
    >
      <div className="mb-4">
        <Link to="/products" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Products</span>
        </Link>
      </div>

      {isEdit && detailQuery.isLoading ? (
        <SkeletonTable rows={5} cols={4} />
      ) : isEdit && detailQuery.isError ? (
        <ErrorState
          title="Could not load product"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitForm(false);
          }}
          className="space-y-6"
        >
          {saveNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--success)]/40 px-4 py-3 text-sm text-[var(--success)]">
              <CheckCircle2 size={18} strokeWidth={1.75} />
              <span>{saveNotice}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 px-4 py-3 text-sm text-[var(--danger)]"
            >
              <AlertCircle size={18} strokeWidth={1.75} />
              <span>{formError}</span>
            </div>
          )}

          {/* Product Details */}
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
                  placeholder="e.g. Cotton Nighty, Kanjivaram Saree, Ponni Rice, USB-C Charger"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">HSN Code</label>
                <input
                  type="text"
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  placeholder="Remembered per category"
                  className="input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="input"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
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
                  <label className="mb-1.5 block text-sm font-medium">Fallback GST %</label>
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

          {/* Product Type Selector */}
          <div className="card space-y-3">
            <h2 className="h3">Product Type</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  key: 'single',
                  title: 'Single item',
                  desc: 'One SKU, no sizes or variants (e.g. phone charger)',
                },
                {
                  key: 'size_color',
                  title: 'Size & Colour',
                  desc: 'Sizes only (nighty), colours only (saree), or both',
                },
                {
                  key: 'custom',
                  title: 'Custom attributes',
                  desc: 'Up to 2 custom attributes (e.g. Weight, Capacity, Material)',
                },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleProductTypeChange(opt.key)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    productType === opt.key
                      ? 'border-[var(--primary)] bg-[var(--primary)]/8'
                      : 'border-[var(--border)] hover:border-[var(--primary)]/60'
                  }`}
                >
                  <div className="font-semibold">{opt.title}</div>
                  <div className="caption mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Size & Colour Builder */}
          {productType === 'size_color' && (
            <div className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="h3">Sizes &amp; Colours</h2>
                  <p className="caption">
                    Choose sizes only, colours only, or both. Generating adds missing combinations
                    without overwriting existing rows.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={generateSizeColorMatrix}
                  className="btn btn-primary"
                >
                  Generate Missing Variants
                </button>
              </div>

              {/* Size Groups */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="caption mr-1">Size group:</span>
                  {SIZE_GROUPS.map((grp) => (
                    <button
                      key={grp.key}
                      type="button"
                      onClick={() => setSizeGroup(grp.key)}
                      className={`btn min-h-[36px] px-3 text-xs ${
                        sizeGroup === grp.key ? 'btn-primary' : ''
                      }`}
                    >
                      {grp.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2.5">
                    <div className="text-sm font-medium">
                      Sizes ({selectedSizes.length} selected)
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={sizeInput}
                        onChange={(e) => setSizeInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSizeChip();
                          }
                        }}
                        placeholder="Add size and press Enter (e.g. 42, XXL)"
                        className="input"
                      />
                      <button type="button" onClick={handleAddSizeChip} className="btn">
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeGroupSizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleChip(selectedSizes, setSelectedSizes, s)}
                          className={`btn min-h-[36px] px-3 text-xs ${
                            includesIgnoreCase(selectedSizes, s) ? 'btn-primary' : ''
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                      {sizeGroup === 'custom' && activeGroupSizes.length === 0 && (
                        <span className="caption">
                          Add custom sizes above; they will save to this category.
                        </span>
                      )}
                    </div>
                    {selectedSizes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedSizes.map((s) => (
                          <span key={s} className="badge gap-1.5 py-1 text-[var(--primary)]">
                            <span>{s}</span>
                            <button
                              type="button"
                              aria-label={`Remove size ${s}`}
                              onClick={() => toggleChip(selectedSizes, setSelectedSizes, s)}
                              className="hover:text-[var(--danger)]"
                            >
                              <X size={14} strokeWidth={1.75} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-sm font-medium">
                      Colours ({selectedColors.length} selected)
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={colorInput}
                        onChange={(e) => setColorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddColorChip();
                          }
                        }}
                        placeholder="Add colour and press Enter (e.g. Mustard)"
                        className="input"
                      />
                      <button type="button" onClick={handleAddColorChip} className="btn">
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleChip(selectedColors, setSelectedColors, c)}
                          className={`btn min-h-[36px] px-3 text-xs ${
                            includesIgnoreCase(selectedColors, c) ? 'btn-primary' : ''
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    {selectedColors.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedColors.map((c) => (
                          <span key={c} className="badge gap-1.5 py-1 text-[var(--primary)]">
                            <span>{c}</span>
                            <button
                              type="button"
                              aria-label={`Remove colour ${c}`}
                              onClick={() => toggleChip(selectedColors, setSelectedColors, c)}
                              className="hover:text-[var(--danger)]"
                            >
                              <X size={14} strokeWidth={1.75} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Attributes Builder (up to 2) */}
          {productType === 'custom' && (
            <div className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="h3">Custom Attributes (up to 2)</h2>
                  <p className="caption">
                    Define attributes like Weight (1 kg, 5 kg), Capacity (500 ml), or Material.
                  </p>
                </div>
                <div className="flex gap-2">
                  {attrNames.length < 2 && (
                    <button
                      type="button"
                      onClick={() => setAttrNames((prev) => [...prev, 'Material'])}
                      className="btn"
                    >
                      <Plus size={18} strokeWidth={1.75} />
                      <span>Add Attribute</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={generateCustomMatrix}
                    className="btn btn-primary"
                  >
                    Generate Missing Variants
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {attrNames.map((attrName, attrIdx) => (
                  <div key={attrIdx} className="space-y-2 rounded-xl border border-[var(--border)] p-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={attrName}
                        onChange={(e) =>
                          setAttrNames((prev) =>
                            prev.map((a, i) => (i === attrIdx ? e.target.value : a))
                          )
                        }
                        placeholder={`Attribute ${attrIdx + 1} name (e.g. Weight)`}
                        className="input"
                      />
                      {attrNames.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setAttrNames((prev) => prev.filter((_, i) => i !== attrIdx));
                            setAttrValues((prev) => prev.filter((_, i) => i !== attrIdx));
                          }}
                          className="btn btn-danger"
                        >
                          <Trash2 size={18} strokeWidth={1.75} />
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={attrInputs[attrIdx] || ''}
                        onChange={(e) =>
                          setAttrInputs((prev) =>
                            prev.map((val, i) => (i === attrIdx ? e.target.value : val))
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomAttrValue(attrIdx);
                          }
                        }}
                        placeholder="Add value & press Enter (e.g. 1 kg, 5 kg)"
                        className="input"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomAttrValue(attrIdx)}
                        className="btn"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(attrValues[attrIdx] || []).map((val) => (
                        <span key={val} className="badge gap-1.5 py-1 text-[var(--primary)]">
                          <span>{val}</span>
                          <button
                            type="button"
                            onClick={() => removeCustomAttrValue(attrIdx, val)}
                            className="hover:text-[var(--danger)]"
                          >
                            <X size={14} strokeWidth={1.75} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Single Item vs Variants Table */}
          {productType === 'single' ? (
            <div className="card space-y-4">
              <h2 className="h3">Single Item Pricing &amp; Stock</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">SKU *</label>
                  <input
                    required
                    value={variants[0]?.sku || ''}
                    onChange={(e) => updateVariant(0, 'sku', e.target.value)}
                    placeholder="CHG-USBC-01"
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Barcode</label>
                  <input
                    value={variants[0]?.barcode || ''}
                    onChange={(e) => updateVariant(0, 'barcode', e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variants[0]?.costRupees || '0'}
                    onChange={(e) => updateVariant(0, 'costRupees', e.target.value)}
                    className="input amount"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Retail Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={variants[0]?.sellingRupees || ''}
                    onChange={(e) => updateVariant(0, 'sellingRupees', e.target.value)}
                    className="input amount"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Wholesale Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variants[0]?.wholesaleRupees || ''}
                    onChange={(e) => updateVariant(0, 'wholesaleRupees', e.target.value)}
                    className="input amount"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    {isEdit ? 'Current Stock' : 'Opening Stock'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={isEdit}
                    value={variants[0]?.initialStock || '0'}
                    onChange={(e) => updateVariant(0, 'initialStock', e.target.value)}
                    className="input amount"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="h3">Variants ({variants.length})</h2>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      makeVariantRow({
                        unit,
                        attributes:
                          productType === 'custom'
                            ? Object.fromEntries(
                                attrNames.filter(Boolean).map((a) => [a, ''])
                              )
                            : {},
                      }),
                    ])
                  }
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
                      {productType === 'size_color' ? (
                        <>
                          <th>Size</th>
                          <th>Colour</th>
                        </>
                      ) : (
                        attrNames
                          .map((a) => a.trim())
                          .filter(Boolean)
                          .map((a) => <th key={a}>{a}</th>)
                      )}
                      <th className="amount">MRP (₹)</th>
                      <th className="amount">Retail (₹)</th>
                      <th className="amount">Wholesale (₹)</th>
                      <th className="amount">Min WS Qty</th>
                      <th className="amount">Cost (₹)</th>
                      {!isEdit && <th className="amount">Opening Stock</th>}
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
                        {productType === 'size_color' ? (
                          <>
                            <td>
                              <input
                                value={v.size}
                                onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                                placeholder="Optional"
                                className="input min-w-[80px]"
                              />
                            </td>
                            <td>
                              <input
                                value={v.color}
                                onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                                placeholder="Optional"
                                className="input min-w-[95px]"
                              />
                            </td>
                          </>
                        ) : (
                          attrNames
                            .map((a) => a.trim())
                            .filter(Boolean)
                            .map((a) => (
                              <td key={a}>
                                <input
                                  value={v.attributes?.[a] || ''}
                                  onChange={(e) => updateVariantAttr(idx, a, e.target.value)}
                                  className="input min-w-[95px]"
                                />
                              </td>
                            ))
                        )}
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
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
                              onClick={() =>
                                setVariants((prev) => prev.filter((_, i) => i !== idx))
                              }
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
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <Link to="/products" className="btn">
              Cancel
            </Link>
            {!isEdit && (
              <button
                type="button"
                disabled={saveMutation.isPending}
                onClick={() => submitForm(true)}
                className="btn"
              >
                <Plus size={18} strokeWidth={1.75} />
                <span>Save &amp; add another</span>
              </button>
            )}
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
