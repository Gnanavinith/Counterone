import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, ChartColumn, Download, Package, TrendingUp } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';
import {
  ComparisonBarChart,
  PaymentSplitChart,
  SalesTrendChart,
} from '@/features/reports/components/ReportCharts.jsx';

export default function ReportsPage() {
  const user = useAuthStore((s) => s.user);
  const branchId = useBranchStore((s) => s.selectedBranchId);
  const canViewProfit = hasPermission(user?.role, PERMISSIONS.PROFIT_REPORT_READ);
  const canCompareBranches = hasPermission(user?.role, PERMISSIONS.BRANCH_COMPARE_READ);

  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const salesQuery = useQuery({
    queryKey: ['reports', 'sales', { branchId, from, to }],
    queryFn: () =>
      apiClient.get('/reports/sales', {
        params: {
          branchId: branchId || undefined,
          from: from || undefined,
          to: to || undefined,
        },
      }),
    enabled: tab === 'sales',
  });

  const stockQuery = useQuery({
    queryKey: ['reports', 'stock', branchId],
    queryFn: () =>
      apiClient.get('/reports/stock', {
        params: { branchId: branchId || undefined },
      }),
    enabled: tab === 'stock',
  });

  const profitQuery = useQuery({
    queryKey: ['reports', 'profit', { branchId, from, to }],
    queryFn: () =>
      apiClient.get('/reports/profit', {
        params: {
          branchId: branchId || undefined,
          from: from || undefined,
          to: to || undefined,
        },
      }),
    enabled: tab === 'profit' && canViewProfit,
  });

  const branchesQuery = useQuery({
    queryKey: ['reports', 'branches'],
    queryFn: () => apiClient.get('/reports/branches'),
    enabled: tab === 'branches' && canCompareBranches,
  });

  const sales = salesQuery.data?.data;
  const stock = stockQuery.data?.data;
  const profit = profitQuery.data?.data;
  const branchRows = branchesQuery.data?.data?.branches || [];

  const handleExportCsv = () => {
    if (tab === 'sales' && sales?.byDay) {
      const rows = [
        ['Date', 'Bills', 'Sales (INR)', 'Tax (INR)'],
        ...sales.byDay.map((d) => [
          d.date,
          d.bills,
          (d.salesPaise / 100).toFixed(2),
          (d.taxPaise / 100).toFixed(2),
        ]),
      ];
      downloadCsv('sales-gst-report.csv', rows);
    } else if (tab === 'stock' && stock?.items) {
      const rows = [
        ['Product', 'SKU', 'Size', 'Colour', 'Quantity', 'Cost Value (INR)', 'Retail Value (INR)'],
        ...stock.items.map((it) => [
          it.productName,
          it.sku,
          it.size,
          it.color,
          it.quantity,
          (it.costValuePaise / 100).toFixed(2),
          (it.retailValuePaise / 100).toFixed(2),
        ]),
      ];
      downloadCsv('stock-value-report.csv', rows);
    }
  };

  return (
    <DashboardLayout
      title="Reports"
      actions={
        tab === 'sales' || tab === 'stock' ? (
          <button type="button" onClick={handleExportCsv} className="btn btn-primary">
            <Download size={18} strokeWidth={1.75} />
            <span>Export CSV</span>
          </button>
        ) : null
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('sales')}
          className={`btn ${tab === 'sales' ? 'btn-primary' : ''}`}
        >
          <ChartColumn size={18} strokeWidth={1.75} />
          <span>Sales &amp; GST</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('stock')}
          className={`btn ${tab === 'stock' ? 'btn-primary' : ''}`}
        >
          <Package size={18} strokeWidth={1.75} />
          <span>Stock Value</span>
        </button>
        {canViewProfit && (
          <button
            type="button"
            onClick={() => setTab('profit')}
            className={`btn ${tab === 'profit' ? 'btn-primary' : ''}`}
          >
            <TrendingUp size={18} strokeWidth={1.75} />
            <span>Profit</span>
          </button>
        )}
        {canCompareBranches && (
          <button
            type="button"
            onClick={() => setTab('branches')}
            className={`btn ${tab === 'branches' ? 'btn-primary' : ''}`}
          >
            <Building2 size={18} strokeWidth={1.75} />
            <span>Branches</span>
          </button>
        )}
      </div>
      {(tab === 'sales' || tab === 'profit') && (
        <div className="card mb-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="caption mb-1 block">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="caption mb-1 block">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="input"
            />
          </div>
          {(from || to) && (
            <button
              type="button"
              onClick={() => {
                setFrom('');
                setTo('');
              }}
              className="btn"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {tab === 'sales' && (
        <>
          {salesQuery.isLoading ? (
            <div className="space-y-4">
              <SkeletonCards count={4} />
              <SkeletonTable rows={5} cols={4} />
            </div>
          ) : salesQuery.isError ? (
            <ErrorState
              title="Could not load sales report"
              message={salesQuery.error?.message}
              onRetry={() => salesQuery.refetch()}
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card">
                  <div className="caption">Total Sales</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(sales?.totalSalesPaise || 0)}
                  </div>
                  <div className="caption mt-1">{sales?.billCount || 0} bills</div>
                </div>
                <div className="card">
                  <div className="caption">Taxable Value</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(sales?.totalTaxablePaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">CGST + SGST</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR((sales?.cgstPaise || 0) + (sales?.sgstPaise || 0))}
                  </div>
                  <div className="caption mt-1">
                    CGST {formatINR(sales?.cgstPaise || 0)} · SGST {formatINR(sales?.sgstPaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">IGST</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(sales?.igstPaise || 0)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="card space-y-3">
                  <h2 className="h3">Sales Trend</h2>
                  <SalesTrendChart
                    data={[...(sales?.byDay || [])]
                      .reverse()
                      .map((d) => ({ ...d, label: d.date }))}
                  />
                </div>
                <div className="card space-y-3">
                  <h2 className="h3">Payment Methods</h2>
                  <PaymentSplitChart data={sales?.byMethod || []} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="card overflow-x-auto">
                  <h2 className="h3 mb-3">By Staff</h2>
                  {sales?.byStaff?.length ? (
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Staff</th>
                          <th className="amount">Bills</th>
                          <th className="amount">Sales</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sales.byStaff.map((s) => (
                          <tr key={s.staffName}>
                            <td>
                              {s.staffName} <span className="caption uppercase">{s.role}</span>
                            </td>
                            <td className="amount">{s.bills}</td>
                            <td className="amount">{formatINR(s.salesPaise)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="caption">No staff sales yet.</p>
                  )}
                </div>

                <div className="card overflow-x-auto">
                  <h2 className="h3 mb-3">Top Items</h2>
                  {sales?.byItem?.length ? (
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th className="amount">Qty</th>
                          <th className="amount">Sales</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sales.byItem.map((it) => (
                          <tr key={it.sku || it.name}>
                            <td>
                              <div className="font-medium">{it.name}</div>
                              <div className="caption">{it.sku}</div>
                            </td>
                            <td className="amount">{it.qty}</td>
                            <td className="amount">{formatINR(it.salesPaise)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="caption">No items sold yet.</p>
                  )}
                </div>
              </div>

              <div className="card overflow-x-auto">
                <h2 className="h3 mb-3">Daily Sales &amp; GST</h2>
                {sales?.byDay?.length ? (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th className="amount">Bills</th>
                        <th className="amount">GST</th>
                        <th className="amount">Sales</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.byDay.map((d) => (
                        <tr key={d.date}>
                          <td>{d.date}</td>
                          <td className="amount">{d.bills}</td>
                          <td className="amount">{formatINR(d.taxPaise)}</td>
                          <td className="amount">{formatINR(d.salesPaise)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <EmptyState icon={ChartColumn} title="No sales in this date range" />
                )}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'stock' && (
        <>
          {stockQuery.isLoading ? (
            <div className="space-y-4">
              <SkeletonCards count={3} />
              <SkeletonTable rows={6} cols={5} />
            </div>
          ) : stockQuery.isError ? (
            <ErrorState
              title="Could not load stock value report"
              message={stockQuery.error?.message}
              onRetry={() => stockQuery.refetch()}
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="card">
                  <div className="caption">Total Units</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {stock?.totalUnits || 0}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Stock Value (Cost)</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(stock?.totalCostValuePaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Stock Value (Retail)</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(stock?.totalRetailValuePaise || 0)}
                  </div>
                </div>
              </div>

              <div className="card space-y-3">
                <h2 className="h3">Top Stock Value (Cost vs Retail)</h2>
                <ComparisonBarChart
                  data={(stock?.items || []).slice(0, 8).map((it) => ({
                    name: it.sku || it.productName,
                    costValuePaise: it.costValuePaise || 0,
                    retailValuePaise: it.retailValuePaise || 0,
                  }))}
                  bars={[
                    { dataKey: 'costValuePaise', name: 'Cost Value', color: 'var(--muted)' },
                    { dataKey: 'retailValuePaise', name: 'Retail Value', color: 'var(--primary)' },
                  ]}
                  emptyText="No stock valuation data yet."
                />
              </div>

              <div className="card overflow-x-auto">
                <h2 className="h3 mb-3">Variant Valuation</h2>
                {stock?.items?.length ? (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th className="amount">Qty</th>
                        <th className="amount">Cost Value</th>
                        <th className="amount">Retail Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stock.items.map((it) => (
                        <tr key={it.id}>
                          <td className="font-medium">{it.productName}</td>
                          <td className="caption">
                            {it.sku} · {it.size} · {it.color}
                          </td>
                          <td className="amount">{it.quantity}</td>
                          <td className="amount">{formatINR(it.costValuePaise)}</td>
                          <td className="amount">{formatINR(it.retailValuePaise)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <EmptyState icon={Package} title="No inventory found" />
                )}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'profit' && canViewProfit && (
        <>
          {profitQuery.isLoading ? (
            <SkeletonCards count={4} />
          ) : profitQuery.isError ? (
            <ErrorState
              title="Could not load profit report"
              message={profitQuery.error?.message}
              onRetry={() => profitQuery.refetch()}
            />
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="card">
                  <div className="caption">Taxable Revenue</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(profit?.revenuePaise || 0)}
                  </div>
                  <div className="caption mt-1">
                    Gross billed: {formatINR(profit?.grossSalesPaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Cost of Goods Sold (COGS)</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(profit?.cogsPaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Gross Profit</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(profit?.grossProfitPaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Expenses</div>
                  <div className="amount text-left text-2xl font-bold mt-1">
                    {formatINR(profit?.expensesPaise || 0)}
                  </div>
                </div>
                <div className="card">
                  <div className="caption">Net Profit</div>
                  <div
                    className={`amount text-left text-2xl font-bold mt-1 ${
                      (profit?.netProfitPaise || 0) < 0
                        ? 'text-[var(--danger)]'
                        : 'text-[var(--success)]'
                    }`}
                  >
                    {formatINR(profit?.netProfitPaise || 0)}
                  </div>
                </div>
              </div>

              <div className="card space-y-3">
                <h2 className="h3">Profit &amp; Loss Breakdown</h2>
                <ComparisonBarChart
                  data={
                    (profit?.grossSalesPaise || 0) > 0 || (profit?.expensesPaise || 0) > 0
                      ? [
                          { name: 'Revenue', amountPaise: profit?.revenuePaise || 0 },
                          { name: 'COGS', amountPaise: profit?.cogsPaise || 0 },
                          { name: 'Gross Profit', amountPaise: profit?.grossProfitPaise || 0 },
                          { name: 'Expenses', amountPaise: profit?.expensesPaise || 0 },
                          { name: 'Net Profit', amountPaise: profit?.netProfitPaise || 0 },
                        ]
                      : []
                  }
                  bars={[{ dataKey: 'amountPaise', name: 'Amount', color: 'var(--primary)' }]}
                  emptyText="No profit data in this period."
                />
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'branches' && canCompareBranches && (
        <>
          {branchesQuery.isLoading ? (
            <SkeletonTable rows={4} cols={6} />
          ) : branchesQuery.isError ? (
            <ErrorState
              title="Could not load branch comparison"
              message={branchesQuery.error?.message}
              onRetry={() => branchesQuery.refetch()}
            />
          ) : (
            <div className="space-y-6">
              <div className="card space-y-3">
                <h2 className="h3">Branch Sales vs Profit</h2>
                <ComparisonBarChart
                  data={branchRows.map((r) => ({
                    name: r.code || r.name,
                    salesPaise: r.salesPaise || 0,
                    profitPaise: r.profitPaise || 0,
                  }))}
                  bars={[
                    { dataKey: 'salesPaise', name: 'Sales', color: 'var(--primary)' },
                    { dataKey: 'profitPaise', name: 'Profit', color: 'var(--success)' },
                  ]}
                  emptyText="No branch sales data yet."
                />
              </div>

              <div className="card overflow-x-auto">
                <h2 className="h3 mb-3">Branch Comparison</h2>
              <table className="table">
                <thead>
                  <tr>
                    <th>Branch</th>
                    <th className="amount">Bills</th>
                    <th className="amount">Sales</th>
                    <th className="amount">Profit</th>
                    <th className="amount">Stock Value</th>
                    <th className="amount">Dues</th>
                  </tr>
                </thead>
                <tbody>
                  {branchRows.map((r) => (
                    <tr key={r.branchId}>
                      <td>
                        <div className="font-semibold">{r.name}</div>
                        <div className="caption">{r.code}</div>
                      </td>
                      <td className="amount">{r.billCount}</td>
                      <td className="amount">{formatINR(r.salesPaise)}</td>
                      <td className="amount">{formatINR(r.profitPaise)}</td>
                      <td className="amount">{formatINR(r.stockValuePaise)}</td>
                      <td className="amount text-[var(--danger)]">{formatINR(r.duesPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
