import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Lock,
  PauseCircle,
  Plus,
  Printer,
  ReceiptIndianRupee,
  Search,
  Trash2,
  Unlock,
  UserPlus,
  X,
} from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import ReceiptModal from '@/features/billing/components/ReceiptModal.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { calculateBillPreview } from '@/features/billing/utils/billingMath.js';
import { formatINR, fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function PosPage() {
  const searchInputRef = useRef(null);
  const user = useAuthStore((s) => s.user);
  const business = useAuthStore((s) => s.business);
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const activeBranchId = selectedBranchId || branches[0]?.id || '';

  const canApproveDiscount = hasPermission(user?.role, PERMISSIONS.DISCOUNT_APPROVE);
  const canApproveCredit = hasPermission(user?.role, PERMISSIONS.CREDIT_APPROVE);

  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [heldInvoiceId, setHeldInvoiceId] = useState(null);
  const [billDiscountRupees, setBillDiscountRupees] = useState('0');
  const [isInterState, setIsInterState] = useState(false);
  const [mode, setMode] = useState('retail');
  const [documentType, setDocumentType] = useState('tax_invoice');

  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [approveCreditOverride, setApproveCreditOverride] = useState(false);
  const [paymentLines, setPaymentLines] = useState([
    { method: 'cash', amountRupees: '', reference: '' },
  ]);
  const [billError, setBillError] = useState('');
  const [completedReceipt, setCompletedReceipt] = useState(null);

  // Counter Open / Close state
  const [counterModal, setCounterModal] = useState(null); // 'open' | 'close' | null
  const [counterCashRupees, setCounterCashRupees] = useState('0');
  const [counterName, setCounterName] = useState('Counter 1');
  const [counterNotes, setCounterNotes] = useState('');

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiClient.get('/settings'),
  });
  const settings = settingsQuery.data?.data?.settings;

  const counterQuery = useQuery({
    queryKey: ['counters', 'current', activeBranchId],
    queryFn: () =>
      apiClient.get('/counters/current', {
        params: { branchId: activeBranchId || undefined },
      }),
    enabled: Boolean(activeBranchId),
  });
  const currentCounter = counterQuery.data?.data?.counter;

  const openCounterMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/counters/open', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counters'] });
      setCounterModal(null);
      setCounterCashRupees('0');
    },
    onError: (err) => setBillError(err?.message || 'Could not open counter'),
  });

  const closeCounterMutation = useMutation({
    mutationFn: ({ id, payload }) => apiClient.post(`/counters/${id}/close`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counters'] });
      setCounterModal(null);
      setCounterCashRupees('0');
      setCounterNotes('');
    },
    onError: (err) => setBillError(err?.message || 'Could not close counter'),
  });

  const lookupQuery = useQuery({
    queryKey: ['products', 'lookup', query, activeBranchId],
    queryFn: () =>
      apiClient.get('/products/lookup', {
        params: { q: query.trim(), branchId: activeBranchId || undefined },
      }),
  });

  const heldBillsQuery = useQuery({
    queryKey: ['invoices', 'held', activeBranchId],
    queryFn: () =>
      apiClient.get('/invoices', {
        params: { status: 'held', branchId: activeBranchId || undefined, limit: 10 },
      }),
  });

  const customerLookupQuery = useQuery({
    queryKey: ['customers', 'lookup', customerPhone],
    queryFn: () =>
      apiClient.get('/customers', { params: { search: customerPhone.trim(), limit: 5 } }),
    enabled: customerPhone.trim().length >= 3 && !selectedCustomer,
  });

  const createCustomerMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/customers', payload),
    onSuccess: (res) => {
      const cust = res.data?.customer;
      if (cust) {
        selectBuyer(cust);
        setShowQuickCustomer(false);
        setNewCustomerName('');
      }
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (err) => setBillError(err?.message || 'Could not add customer'),
  });

  const createBillMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/invoices', payload),
    onSuccess: async (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['counters'] });

      const inv = res.data?.invoice;
      setCart([]);
      setHeldInvoiceId(null);
      setBillDiscountRupees('0');
      setSelectedCustomer(null);
      setCustomerPhone('');
      setMode('retail');
      setDocumentType('tax_invoice');
      setApproveCreditOverride(false);
      setPaymentModalOpen(false);
      setBillError('');

      if (variables.status !== 'held' && inv?.id) {
        try {
          const detail = await apiClient.get(`/invoices/${inv.id}`);
          setCompletedReceipt(detail.data);
        } catch {
          setCompletedReceipt({ invoice: inv, items: [], payments: [] });
        }
      }
    },
    onError: (err) => {
      setBillError(err?.message || 'Failed to save bill');
    },
  });

  const selectBuyer = (cust) => {
    setSelectedCustomer(cust);
    setCustomerPhone(cust?.phone || '');
    const nextMode = cust?.type === 'wholesale' ? 'wholesale' : 'retail';
    setMode(nextMode);
    setCart((prev) =>
      prev.map((item) => ({
        ...item,
        unitPricePaise:
          nextMode === 'wholesale'
            ? item.wholesalePricePaise || item.retailPricePaise
            : item.retailPricePaise,
      }))
    );
  };

  const preview = useMemo(
    () =>
      calculateBillPreview({
        items: cart,
        billDiscountPaise: toPaise(billDiscountRupees),
        isInterState,
        isTaxInclusive: settings?.isTaxInclusive ?? true,
        settings:
          documentType === 'bill_of_supply'
            ? { defaultGstRatePercent: 0, gstRules: [] }
            : settings,
      }),
    [cart, billDiscountRupees, isInterState, settings, documentType]
  );

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const addVariantToCart = (variant) => {
    setBillError('');
    const activePrice =
      mode === 'wholesale'
        ? variant.wholesalePricePaise || variant.sellingPricePaise
        : variant.sellingPricePaise;
    const minQty = mode === 'wholesale' ? variant.minWholesaleQty || 1 : 1;

    setCart((prev) => {
      const idx = prev.findIndex((x) => x.variantId === variant.variantId);
      if (idx >= 0) {
        return prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
      }
      const attrLabel = [
        variant.size,
        variant.color,
        ...Object.entries(variant.attributes || {})
          .filter(([, val]) => val)
          .map(([k, val]) => `${k}: ${val}`),
      ]
        .filter(Boolean)
        .join(', ');

      return [
        ...prev,
        {
          productId: variant.productId,
          variantId: variant.variantId,
          categoryId: variant.categoryId || '',
          name: attrLabel ? `${variant.productName} (${attrLabel})` : variant.productName,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          hsnCode: variant.hsnCode || '',
          qty: minQty,
          minWholesaleQty: variant.minWholesaleQty || 1,
          retailPricePaise: variant.sellingPricePaise,
          wholesalePricePaise: variant.wholesalePricePaise || variant.sellingPricePaise,
          unitPricePaise: activePrice,
          discountPaise: 0,
        },
      ];
    });
  };

  const handleScanEnter = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = query.trim();
    const matches = lookupQuery.data?.data?.items || [];
    if (!trimmed || !matches.length) return;
    const upper = trimmed.toUpperCase();
    const exact = matches.find((m) => m.barcode === trimmed || m.sku === upper) || matches[0];
    if (exact) {
      addVariantToCart(exact);
      setQuery('');
    }
  };

  const openPaymentModal = () => {
    if (!cart.length) {
      setBillError('Add at least one item before checkout.');
      return;
    }
    setBillError('');
    setPaymentLines([
      {
        method: mode === 'wholesale' && selectedCustomer ? 'credit' : 'cash',
        amountRupees: fromPaise(preview.grandTotalPaise),
        reference: '',
      },
    ]);
    setPaymentModalOpen(true);
  };

  const handleHoldBill = () => {
    if (!cart.length || !activeBranchId) return;
    setBillError('');
    createBillMutation.mutate({
      branchId: activeBranchId,
      clientUuid: crypto.randomUUID(),
      customerId: selectedCustomer?.id || undefined,
      mode,
      documentType,
      status: 'held',
      isInterState,
      isTaxInclusive: settings?.isTaxInclusive ?? true,
      billDiscountPaise: preview.billDiscountPaise,
      items: preview.items.map((it) => ({
        productId: it.productId,
        variantId: it.variantId,
        name: it.name,
        sku: it.sku,
        hsnCode: it.hsnCode,
        qty: it.qty,
        unitPricePaise: it.unitPricePaise,
        discountPaise: it.discountPaise,
        gstRatePercent: it.gstRatePercent,
      })),
    });
  };

  const handleResumeHeld = async (inv) => {
    try {
      const detail = await apiClient.get(`/invoices/${inv.id}`);
      const { invoice, items } = detail.data;
      setHeldInvoiceId(invoice.id);
      setIsInterState(Boolean(invoice.isInterState));
      setMode(invoice.mode || 'retail');
      setDocumentType(invoice.documentType || 'tax_invoice');
      setBillDiscountRupees(fromPaise(invoice.billDiscountPaise || 0));
      setSelectedCustomer(invoice.customerId || null);
      setCustomerPhone(invoice.customerId?.phone || '');
      setCart(
        items.map((it) => ({
          productId: it.productId,
          variantId: it.variantId,
          name: it.name,
          sku: it.sku,
          hsnCode: it.hsnCode || '',
          qty: it.qty,
          retailPricePaise: it.unitPricePaise,
          wholesalePricePaise: it.unitPricePaise,
          unitPricePaise: it.unitPricePaise,
          discountPaise: it.discountPaise || 0,
        }))
      );
    } catch (err) {
      setBillError(err?.message || 'Could not load held bill');
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'F4') {
        e.preventDefault();
        handleHoldBill();
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (!paymentModalOpen) openPaymentModal();
      } else if (e.key === 'Escape') {
        if (paymentModalOpen) setPaymentModalOpen(false);
        if (completedReceipt) setCompletedReceipt(null);
        if (counterModal) setCounterModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const paymentCreditPaise = paymentLines
    .filter((p) => p.method === 'credit')
    .reduce((sum, p) => sum + toPaise(p.amountRupees), 0);

  const creditExceeded =
    paymentCreditPaise > 0 &&
    selectedCustomer?.creditLimitPaise > 0 &&
    (selectedCustomer.outstandingPaise || 0) + paymentCreditPaise >
      selectedCustomer.creditLimitPaise;

  const handleCompletePayment = (e) => {
    e.preventDefault();
    if (!activeBranchId) {
      setBillError('Select an active branch first.');
      return;
    }

    const payments = paymentLines
      .map((p) => ({
        method: p.method,
        amountPaise: toPaise(p.amountRupees),
        reference: p.reference?.trim() || undefined,
      }))
      .filter((p) => p.amountPaise > 0);

    if (payments.some((p) => p.method === 'credit') && !selectedCustomer) {
      setBillError('Select a buyer for Credit payment.');
      return;
    }

    createBillMutation.mutate({
      branchId: activeBranchId,
      clientUuid: crypto.randomUUID(),
      heldInvoiceId: heldInvoiceId || undefined,
      customerId: selectedCustomer?.id || undefined,
      mode,
      documentType,
      approveCreditOverride,
      isInterState,
      isTaxInclusive: settings?.isTaxInclusive ?? true,
      billDiscountPaise: preview.billDiscountPaise,
      items: preview.items.map((it) => ({
        productId: it.productId,
        variantId: it.variantId,
        name: it.name,
        sku: it.sku,
        hsnCode: it.hsnCode,
        qty: it.qty,
        unitPricePaise: it.unitPricePaise,
        discountPaise: it.discountPaise,
        gstRatePercent: it.gstRatePercent,
      })),
      payments,
    });
  };

  const lookupItems = lookupQuery.data?.data?.items || [];
  const heldBills = heldBillsQuery.data?.data?.invoices || [];
  const customerMatches = customerLookupQuery.data?.data?.customers || [];

  const totalEnteredPaymentPaise = paymentLines.reduce(
    (sum, p) => sum + toPaise(p.amountRupees),
    0
  );
  const balancePaise = preview.grandTotalPaise - totalEnteredPaymentPaise;
  const counterDiffPaise =
    toPaise(counterCashRupees) - (currentCounter?.expectedCashPaise || 0);

  return (
    <DashboardLayout
      title="New Bill"
      actions={
        currentCounter ? (
          <button
            type="button"
            onClick={() => {
              setCounterCashRupees(fromPaise(currentCounter.expectedCashPaise));
              setCounterModal('close');
            }}
            className="btn btn-primary"
          >
            <Lock size={18} strokeWidth={1.75} />
            <span>Close Counter</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCounterCashRupees('0');
              setCounterModal('open');
            }}
            className="btn btn-primary"
          >
            <Unlock size={18} strokeWidth={1.75} />
            <span>Open Counter</span>
          </button>
        )
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="badge uppercase">
          {mode === 'wholesale' ? 'Wholesale Mode' : 'Retail Mode'}
        </span>
        <div className="hidden items-center gap-2 text-xs text-[var(--muted)] sm:flex">
          <span>[F2] Search</span>
          <span>·</span>
          <span>[F4] Hold</span>
          <span>·</span>
          <span>[F9] Pay</span>
        </div>
      </div>
      {billError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 px-4 py-2.5 text-sm text-[var(--danger)]"
        >
          <AlertCircle size={18} strokeWidth={1.75} />
          <span>{billError}</span>
        </div>
      )}

      {heldBills.length > 0 && (
        <div className="card mb-4 flex flex-wrap items-center gap-2">
          <span className="caption">Held Bills:</span>
          {heldBills.map((hb) => (
            <button key={hb.id} type="button" onClick={() => handleResumeHeld(hb)} className="btn">
              <PauseCircle size={18} strokeWidth={1.75} />
              <span>{hb.invoiceNumber}</span>
              <span className="amount">{formatINR(hb.grandTotalPaise)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="card space-y-3">
            <div className="relative">
              <Search
                size={18}
                strokeWidth={1.75}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleScanEnter}
                placeholder="Scan barcode or search product / SKU (F2)..."
                className="input pl-10"
              />
            </div>

            {lookupQuery.isLoading ? (
              <SkeletonTable rows={3} cols={4} />
            ) : lookupQuery.isError ? (
              <ErrorState
                title="Could not search variants"
                message={lookupQuery.error?.message}
                onRetry={() => lookupQuery.refetch()}
              />
            ) : lookupItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {lookupItems.slice(0, 8).map((v) => {
                  const displayPrice =
                    mode === 'wholesale'
                      ? v.wholesalePricePaise || v.sellingPricePaise
                      : v.sellingPricePaise;
                  return (
                    <button
                      key={v.variantId}
                      type="button"
                      onClick={() => addVariantToCart(v)}
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-left hover:border-[var(--primary)]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">{v.productName}</div>
                        <div className="caption">
                          {v.size} · {v.color} · {v.sku} · Stock: {v.stockQty}
                        </div>
                      </div>
                      <div className="amount shrink-0">{formatINR(displayPrice)}</div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="caption">No matching variants found.</p>
            )}
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Bill Items ({cart.length})</h2>
            {cart.length === 0 ? (
              <p className="caption py-8 text-center">
                Scan a barcode or select an item above to start billing.
              </p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="amount">Rate</th>
                    <th>Qty</th>
                    {canApproveDiscount && <th className="amount">Disc (₹)</th>}
                    <th className="amount">GST</th>
                    <th className="amount">Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {preview.items.map((item, idx) => (
                    <tr key={item.variantId}>
                      <td>
                        <div className="font-medium">{item.name}</div>
                        <div className="caption">{item.sku}</div>
                      </td>
                      <td className="amount">{formatINR(item.unitPricePaise)}</td>
                      <td>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((x, i) =>
                                  i === idx ? { ...x, qty: Math.max(1, x.qty - 1) } : x
                                )
                              )
                            }
                            className="btn px-3"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => {
                              const nextQty = Math.max(1, Math.round(Number(e.target.value) || 1));
                              setCart((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, qty: nextQty } : x))
                              );
                            }}
                            className="input amount w-16 text-center"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x))
                              )
                            }
                            className="btn px-3"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      {canApproveDiscount && (
                        <td className="amount">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={Math.round((item.discountPaise || 0) / 100)}
                            onChange={(e) => {
                              const paise = toPaise(e.target.value);
                              setCart((prev) =>
                                prev.map((x, i) =>
                                  i === idx ? { ...x, discountPaise: paise } : x
                                )
                              );
                            }}
                            className="input amount w-24"
                          />
                        </td>
                      )}
                      <td className="amount caption">{item.gstRatePercent}%</td>
                      <td className="amount">{formatINR(item.totalPaise)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                          className="btn btn-danger"
                        >
                          <Trash2 size={18} strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sticky Summary */}
        <div className="lg:col-span-4">
          <div className="card sticky top-20 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="h3">Bill Summary</h2>
              <select
                aria-label="Document type"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="input h-9 w-36 text-xs"
              >
                <option value="tax_invoice">GST Invoice</option>
                <option value="bill_of_supply">Bill of Supply</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Buyer Phone</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setSelectedCustomer(null);
                    setMode('retail');
                  }}
                  placeholder="9876543210"
                  className="input"
                />
                {!selectedCustomer && customerPhone.trim().length >= 7 && (
                  <button
                    type="button"
                    onClick={() => setShowQuickCustomer((v) => !v)}
                    className="btn shrink-0"
                    title="Quick add buyer"
                  >
                    <UserPlus size={18} strokeWidth={1.75} />
                  </button>
                )}
              </div>

              {selectedCustomer && (
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                  <div>
                    <div className="font-semibold">
                      {selectedCustomer.name}{' '}
                      <span className="badge uppercase">{selectedCustomer.type || 'retail'}</span>
                    </div>
                    <div className="caption">
                      Due: {formatINR(selectedCustomer.outstandingPaise || 0)}
                      {selectedCustomer.creditLimitPaise > 0 &&
                        ` · Limit: ${formatINR(selectedCustomer.creditLimitPaise)}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(null);
                      setCustomerPhone('');
                      setMode('retail');
                    }}
                    className="caption hover:text-[var(--danger)]"
                  >
                    Clear
                  </button>
                </div>
              )}

              {!selectedCustomer && customerMatches.length > 0 && (
                <div className="space-y-1 rounded-lg border border-[var(--border)] p-1">
                  {customerMatches.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectBuyer(c)}
                      className="flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-sm hover:bg-[var(--bg)]"
                    >
                      <span>
                        {c.name} <span className="caption uppercase">({c.type || 'retail'})</span>
                      </span>
                      <span className="caption">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}

              {showQuickCustomer && !selectedCustomer && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="Buyer name"
                    className="input"
                  />
                  <button
                    type="button"
                    disabled={!newCustomerName.trim() || createCustomerMutation.isPending}
                    onClick={() =>
                      createCustomerMutation.mutate({
                        name: newCustomerName.trim(),
                        phone: customerPhone.trim(),
                      })
                    }
                    className="btn btn-primary shrink-0"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-[var(--border)] pt-3">
              {canApproveDiscount && (
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="bill-discount" className="text-sm">
                    Bill Discount (₹)
                  </label>
                  <input
                    id="bill-discount"
                    type="number"
                    min="0"
                    step="1"
                    value={billDiscountRupees}
                    onChange={(e) => setBillDiscountRupees(e.target.value)}
                    className="input amount w-28"
                  />
                </div>
              )}

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between text-sm">
                <span>Inter-state Supply (IGST)</span>
                <input
                  type="checkbox"
                  checked={isInterState}
                  onChange={(e) => setIsInterState(e.target.checked)}
                  className="h-4 w-4"
                />
              </label>
            </div>

            <div className="space-y-1.5 border-t border-[var(--border)] pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Subtotal</span>
                <span className="amount">{formatINR(preview.grossPaise)}</span>
              </div>
              {preview.itemDiscountPaise + preview.billDiscountPaise > 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Discount</span>
                  <span className="amount">
                    -{formatINR(preview.itemDiscountPaise + preview.billDiscountPaise)}
                  </span>
                </div>
              )}
              {documentType !== 'bill_of_supply' &&
                (isInterState ? (
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">IGST</span>
                    <span className="amount">{formatINR(preview.igstPaise)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-[var(--muted)]">CGST</span>
                      <span className="amount">{formatINR(preview.cgstPaise)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--muted)]">SGST</span>
                      <span className="amount">{formatINR(preview.sgstPaise)}</span>
                    </div>
                  </>
                ))}
              {preview.roundOffPaise !== 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Round Off</span>
                  <span className="amount">{formatINR(preview.roundOffPaise)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="h3">Total</span>
              <span className="price-tag amount-total text-2xl">
                {formatINR(preview.grandTotalPaise)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                disabled={!cart.length || createBillMutation.isPending}
                onClick={handleHoldBill}
                className="btn"
              >
                <PauseCircle size={18} strokeWidth={1.75} />
                <span>Hold (F4)</span>
              </button>
              <button
                type="button"
                disabled={!cart.length}
                onClick={openPaymentModal}
                className="btn btn-primary"
              >
                <ReceiptIndianRupee size={18} strokeWidth={1.75} />
                <span>Pay (F9)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Dialog */}
      {paymentModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form onSubmit={handleCompletePayment} className="card w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Collect Payment</h2>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3">
              <span className="text-sm font-medium">Payable Total</span>
              <span className="amount text-xl font-bold">{formatINR(preview.grandTotalPaise)}</span>
            </div>

            {creditExceeded && (
              <div className="rounded-lg border border-[var(--danger)]/40 p-3 text-sm text-[var(--danger)] space-y-2">
                <div>
                  Credit limit ({formatINR(selectedCustomer.creditLimitPaise)}) exceeded.
                </div>
                {canApproveCredit ? (
                  <label className="flex items-center gap-2 text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={approveCreditOverride}
                      onChange={(e) => setApproveCreditOverride(e.target.checked)}
                    />
                    <span>Approve credit limit override (logged to Audit Log)</span>
                  </label>
                ) : (
                  <div>Manager or Owner approval is required to exceed the credit limit.</div>
                )}
              </div>
            )}

            <div className="space-y-3">
              {paymentLines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <select
                    value={line.method}
                    onChange={(e) =>
                      setPaymentLines((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, method: e.target.value } : p))
                      )
                    }
                    className="input col-span-4"
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="credit">Credit</option>
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={line.amountRupees}
                    onChange={(e) =>
                      setPaymentLines((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, amountRupees: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Amount ₹"
                    className="input amount col-span-4"
                  />
                  <input
                    type="text"
                    value={line.reference}
                    onChange={(e) =>
                      setPaymentLines((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, reference: e.target.value } : p
                        )
                      )
                    }
                    placeholder="Ref"
                    className="input col-span-3"
                  />
                  <div className="col-span-1 flex items-center justify-end">
                    {paymentLines.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPaymentLines((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="btn btn-danger px-2"
                      >
                        <Trash2 size={18} strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setPaymentLines((prev) => [
                    ...prev,
                    {
                      method: 'upi',
                      amountRupees: balancePaise > 0 ? fromPaise(balancePaise) : '0.00',
                      reference: '',
                    },
                  ])
                }
                className="btn"
              >
                <Plus size={18} strokeWidth={1.75} />
                <span>Add Split Payment</span>
              </button>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-[var(--muted)]">
                {balancePaise >= 0 ? 'Remaining' : 'Change'}
              </span>
              <span className="amount">{formatINR(Math.abs(balancePaise))}</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPaymentModalOpen(false)} className="btn">
                Cancel (Esc)
              </button>
              <button
                type="submit"
                disabled={createBillMutation.isPending}
                className="btn btn-primary"
              >
                <Printer size={18} strokeWidth={1.75} />
                <span>{createBillMutation.isPending ? 'Saving...' : 'Complete & Print'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Counter Open / Close Modal */}
      {counterModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (counterModal === 'open') {
                openCounterMutation.mutate({
                  branchId: activeBranchId,
                  counterName: counterName.trim() || 'Counter 1',
                  openingCashPaise: toPaise(counterCashRupees),
                });
              } else if (currentCounter) {
                closeCounterMutation.mutate({
                  id: currentCounter.id,
                  payload: {
                    countedCashPaise: toPaise(counterCashRupees),
                    notes: counterNotes.trim() || undefined,
                  },
                });
              }
            }}
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">
                {counterModal === 'open' ? 'Open Counter' : 'Close Counter'}
              </h2>
              <button
                type="button"
                onClick={() => setCounterModal(null)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            {counterModal === 'open' ? (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium">Counter Name</label>
                  <input
                    value={counterName}
                    onChange={(e) => setCounterName(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Opening Cash (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={counterCashRupees}
                    onChange={(e) => setCounterCashRupees(e.target.value)}
                    className="input amount"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">Opening Cash</span>
                  <span className="amount">{formatINR(currentCounter?.openingCashPaise || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">Expected Drawer Cash</span>
                  <span className="amount">{formatINR(currentCounter?.expectedCashPaise || 0)}</span>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Counted Cash (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={counterCashRupees}
                    onChange={(e) => setCounterCashRupees(e.target.value)}
                    className="input amount"
                  />
                </div>
                <div className="flex justify-between text-sm font-semibold">
                  <span>Difference</span>
                  <span
                    className={`amount ${
                      counterDiffPaise === 0
                        ? 'text-[var(--success)]'
                        : 'text-[var(--danger)]'
                    }`}
                  >
                    {formatINR(counterDiffPaise)}
                  </span>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Notes</label>
                  <input
                    value={counterNotes}
                    onChange={(e) => setCounterNotes(e.target.value)}
                    placeholder="Closing remarks"
                    className="input"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCounterModal(null)} className="btn">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {counterModal === 'open' ? 'Open Counter' : 'Confirm Close'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ReceiptModal
        open={Boolean(completedReceipt)}
        onClose={() => setCompletedReceipt(null)}
        invoice={completedReceipt?.invoice}
        items={completedReceipt?.items || []}
        payments={completedReceipt?.payments || []}
        business={business}
        settings={settings}
      />
    </DashboardLayout>
  );
}
