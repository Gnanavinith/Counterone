import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, FileText, Package, ReceiptIndianRupee, Wallet } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR, formatTime } from '@/shared/utils/format.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { EmptyState, ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';
import {
  PaymentSplitChart,
  SalesTrendChart,
  StockHealthChart,
} from '@/features/reports/components/ReportCharts.jsx';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const branchId = useBranchStore((s) => s.selectedBranchId);

  const dashboardQuery = useQuery({
    queryKey: ['reports', 'dashboard', branchId],
    queryFn: () => apiClient.get('/reports/dashboard', { params: branchId ? { branchId } : {} }),
  });

  const summary = dashboardQuery.data?.data;
  const canCreateBill = hasPermission(user?.role, PERMISSIONS.INVOICE_CREATE);

  return (
    <DashboardLayout
      title="Dashboard"
      actions={
        canCreateBill ? (
          <Link to="/pos" className="btn btn-primary">
            <ReceiptIndianRupee size={18} strokeWidth={1.75} />
            <span>New Bill</span>
          </Link>
        ) : null
      }
    >
      {dashboardQuery.isLoading ? (
        <div className="space-y-6">
          <SkeletonCards count={4} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SkeletonTable rows={4} cols={3} />
            <SkeletonTable rows={4} cols={3} />
          </div>
        </div>
      ) : dashboardQuery.isError ? (
        <ErrorState
          title="Could not load dashboard"
          message={dashboardQuery.error?.message}
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          {/* KPI summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card space-y-2">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span className="caption">Today&apos;s Sales</span>
                <ReceiptIndianRupee size={18} strokeWidth={1.75} />
              </div>
              <div className="amount text-left text-2xl font-bold">
                {formatINR(summary?.todayRevenuePaise || 0)}
              </div>
            </div>

            <div className="card space-y-2">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span className="caption">Today&apos;s Bills</span>
                <FileText size={18} strokeWidth={1.75} />
              </div>
              <div className="amount text-left text-2xl font-bold">{summary?.todayOrders || 0}</div>
            </div>

            <div className="card space-y-2">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span className="caption">Total Bills</span>
                <Wallet size={18} strokeWidth={1.75} />
              </div>
              <div className="amount text-left text-2xl font-bold">{summary?.totalInvoices || 0}</div>
            </div>

            <div className="card space-y-2">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span className="caption">Low Stock SKUs</span>
                <AlertTriangle size={18} strokeWidth={1.75} />
              </div>
              <div className="amount text-left text-2xl font-bold text-[var(--danger)]">
                {summary?.lowStockCount || 0}
              </div>
            </div>
          </div>

          {/* Recharts Analytics */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="card space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="h3">Last 7 Days Sales</h2>
                <Link to="/reports" className="caption hover:text-[var(--primary)]">
                  Full report
                </Link>
              </div>
              <SalesTrendChart data={summary?.dailyTrend || []} />
            </div>

            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="h3">Inventory Health</h2>
                <Link to="/inventory/stock" className="caption hover:text-[var(--primary)]">
                  View stock
                </Link>
              </div>
              <StockHealthChart data={summary?.stockBreakdown || []} />
            </div>
          </div>

          {/* Payment Split + Low Stock */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card space-y-4">
              <h2 className="h3">Today&apos;s Payment Split</h2>
              <PaymentSplitChart data={summary?.paymentSplit || []} />
            </div>

            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="h3">Low Stock Alerts</h2>
                <Link to="/inventory/stock" className="caption hover:text-[var(--primary)]">
                  View stock
                </Link>
              </div>
              {summary?.lowStockItems?.length ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>SKU</th>
                      <th className="amount">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.lowStockItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="font-medium">{item.productName}</div>
                          <div className="caption">
                            {item.size} · {item.color}
                          </div>
                        </td>
                        <td className="caption">{item.sku}</td>
                        <td className="amount text-[var(--danger)]">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex items-center gap-2 py-4 text-sm text-[var(--success)]">
                  <Package size={18} strokeWidth={1.75} />
                  <span>All tracked variants are above reorder level.</span>
                </div>
              )}
            </div>
          </div>

          {/* Recent Bills */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="h3">Recent Bills</h2>
              <Link to="/invoices" className="caption hover:text-[var(--primary)]">
                View all
              </Link>
            </div>
            {summary?.recentTransactions?.length ? (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Bill #</th>
                      <th>Customer</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th className="amount">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="font-medium">{tx.invoiceNumber}</td>
                        <td>{tx.customerId?.name || 'Walk-in'}</td>
                        <td className="caption">{formatTime(tx.issuedAt)}</td>
                        <td>
                          <span className="badge uppercase">{tx.status}</span>
                        </td>
                        <td className="amount">{formatINR(tx.grandTotalPaise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No bills yet" description="Create your first bill from New Bill." />
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
