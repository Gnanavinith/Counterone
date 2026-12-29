import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Building2, ChartColumn, Plus, ShieldCheck } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatDateTime, formatINR } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function BranchesPage() {
  const user = useAuthStore((s) => s.user);
  const canCompare = hasPermission(user?.role, PERMISSIONS.BRANCH_COMPARE_READ);
  const canAudit = hasPermission(user?.role, PERMISSIONS.AUDIT_READ);

  const [tab, setTab] = useState('list');

  const branchesQuery = useQuery({
    queryKey: ['branches'],
    queryFn: () => apiClient.get('/branches'),
  });

  const compareQuery = useQuery({
    queryKey: ['reports', 'branches'],
    queryFn: () => apiClient.get('/reports/branches'),
    enabled: tab === 'compare' && canCompare,
  });

  const auditQuery = useQuery({
    queryKey: ['audit'],
    queryFn: () => apiClient.get('/audit'),
    enabled: tab === 'audit' && canAudit,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => apiClient.patch(`/branches/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });

  const branches = branchesQuery.data?.data?.branches || [];
  const compareRows = compareQuery.data?.data?.branches || [];
  const auditLogs = auditQuery.data?.data?.logs || [];

  return (
    <DashboardLayout
      title="Branches"
      actions={
        <Link to="/branches/new" className="btn btn-primary">
          <Plus size={18} strokeWidth={1.75} />
          <span>Add Branch</span>
        </Link>
      }
    >
      {(canCompare || canAudit) && (
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('list')}
            className={`btn ${tab === 'list' ? 'btn-primary' : ''}`}
          >
            <Building2 size={18} strokeWidth={1.75} />
            <span>Branches</span>
          </button>
          {canCompare && (
            <button
              type="button"
              onClick={() => setTab('compare')}
              className={`btn ${tab === 'compare' ? 'btn-primary' : ''}`}
            >
              <ChartColumn size={18} strokeWidth={1.75} />
              <span>Compare</span>
            </button>
          )}
          {canAudit && (
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`btn ${tab === 'audit' ? 'btn-primary' : ''}`}
            >
              <ShieldCheck size={18} strokeWidth={1.75} />
              <span>Audit Log</span>
            </button>
          )}
        </div>
      )}
      {tab === 'list' && (
        <>
          {branchesQuery.isLoading ? (
            <SkeletonTable rows={4} cols={6} />
          ) : branchesQuery.isError ? (
            <ErrorState
              title="Could not load branches"
              message={branchesQuery.error?.message}
              onRetry={() => branchesQuery.refetch()}
            />
          ) : branches.length === 0 ? (
            <EmptyState icon={Building2} title="No branches yet" />
          ) : (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Branch</th>
                    <th>Type</th>
                    <th>GSTIN</th>
                    <th>Prefix / Printer</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div className="font-semibold">{b.name}</div>
                        <div className="caption">
                          {b.code} {b.email ? `· ${b.email}` : ''}{' '}
                          {b.address ? `· ${b.address}` : ''}
                        </div>
                      </td>
                      <td className="uppercase text-xs">{b.type}</td>
                      <td className="caption">{b.gstin || '—'}</td>
                      <td className="caption">
                        {b.invoicePrefix || 'Default'} · {b.printerPaperWidthMm || 80}mm
                      </td>
                      <td>{b.isActive ? 'Active' : 'Inactive'}</td>
                      <td className="text-right">
                        <div className="inline-flex gap-2">
                          <Link to={`/branches/${b.id}/edit`} className="btn">
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              toggleMutation.mutate({ id: b.id, isActive: !b.isActive })
                            }
                            className="btn"
                          >
                            {b.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'compare' && canCompare && (
        <>
          {compareQuery.isLoading ? (
            <SkeletonTable rows={4} cols={6} />
          ) : compareQuery.isError ? (
            <ErrorState
              title="Could not load branch comparison"
              message={compareQuery.error?.message}
              onRetry={() => compareQuery.refetch()}
            />
          ) : (
            <div className="card overflow-x-auto">
              <h2 className="h3 mb-3">Branch Performance Comparison</h2>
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
                  {compareRows.map((r) => (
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
          )}
        </>
      )}

      {tab === 'audit' && canAudit && (
        <>
          {auditQuery.isLoading ? (
            <SkeletonTable rows={6} cols={4} />
          ) : auditQuery.isError ? (
            <ErrorState
              title="Could not load audit log"
              message={auditQuery.error?.message}
              onRetry={() => auditQuery.refetch()}
            />
          ) : auditLogs.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No audit events logged yet" />
          ) : (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="caption">{formatDateTime(log.createdAt)}</td>
                      <td>
                        <div className="font-medium">{log.userId?.name || 'User'}</div>
                        <div className="caption">{log.userId?.role}</div>
                      </td>
                      <td>
                        <span className="badge uppercase">{log.action.replace('_', ' ')}</span>
                      </td>
                      <td className="caption">
                        {log.entity} · {JSON.stringify(log.details || {})}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
