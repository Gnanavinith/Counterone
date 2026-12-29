import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR } from '@/shared/utils/format.js';
import { ROLE_LABELS } from '@/shared/constants/rbac.js';
import { EmptyState, ErrorState, SkeletonCards, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function StaffDetailPage() {
  const { id } = useParams();

  const detailQuery = useQuery({
    queryKey: ['employees', id],
    queryFn: () => apiClient.get(`/employees/${id}`),
  });

  const employee = detailQuery.data?.data?.employee;
  const sales = detailQuery.data?.data?.sales;
  const activityLogs = detailQuery.data?.data?.activityLogs || [];

  return (
    <DashboardLayout
      title={employee?.name || 'Staff Detail'}
      actions={
        <Link to="/staff" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Staff</span>
        </Link>
      }
    >
      {detailQuery.isLoading ? (
        <div className="space-y-4">
          <SkeletonCards count={4} />
          <SkeletonTable rows={5} cols={4} />
        </div>
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load staff profile"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card">
              <div className="caption">Profile</div>
              <div className="h3 mt-1">{employee?.name}</div>
              <div className="caption mt-1">{employee?.email}</div>
              {employee?.phone && <div className="caption">{employee.phone}</div>}
            </div>
            <div className="card">
              <div className="caption">Role &amp; Status</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="badge">{ROLE_LABELS[employee?.role] || employee?.role}</span>
                <span className="badge">{employee?.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="caption mt-2">
                Max discount: {employee?.maxDiscountPercent ?? 0}%
              </div>
            </div>
            <div className="card">
              <div className="caption">Assigned Branches</div>
              <div className="mt-1 text-sm font-medium">
                {(employee?.branchIds || []).map((b) => b.name || b.code).join(', ') ||
                  'All Branches'}
              </div>
            </div>
            <div className="card">
              <div className="caption">Sales by Staff</div>
              <div className="amount text-left text-2xl font-bold mt-1">
                {formatINR(sales?.totalSalesPaise || 0)}
              </div>
              <div className="caption mt-1">{sales?.billCount || 0} bills</div>
            </div>
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Sales by {employee?.name}</h2>
            {!sales?.invoices?.length ? (
              <EmptyState icon={FileText} title="No bills created by this staff member" />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Date</th>
                    <th>Buyer</th>
                    <th>Status</th>
                    <th className="amount">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-semibold">
                        <Link to={`/invoices/${inv.id}`} className="hover:text-[var(--primary)]">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="caption">{formatDateTime(inv.issuedAt)}</td>
                      <td>{inv.customerId?.name || 'Walk-in'}</td>
                      <td>
                        <span className="badge uppercase">{inv.status}</span>
                      </td>
                      <td className="amount">{formatINR(inv.grandTotalPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 mb-3">Activity Log</h2>
            {activityLogs.length === 0 ? (
              <EmptyState icon={ShieldCheck} title="No audit activity logged for this user" />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Action</th>
                    <th>Branch</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="caption">{formatDateTime(log.createdAt)}</td>
                      <td>
                        <span className="badge uppercase">{log.action.replace('_', ' ')}</span>
                      </td>
                      <td className="caption">{log.branchId?.name || '—'}</td>
                      <td className="caption">
                        {log.entity} · {JSON.stringify(log.details || {})}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
