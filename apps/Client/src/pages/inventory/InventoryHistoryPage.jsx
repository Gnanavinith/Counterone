import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { History } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { apiClient } from '../../lib/axios.js';
import { formatDateTime } from '../../lib/format.js';
import { useBranchStore } from '../../stores/branchStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '../../components/ui/StateViews.jsx';

export default function InventoryHistoryPage() {
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);

  const historyQuery = useQuery({
    queryKey: ['inventory', 'history', selectedBranchId],
    queryFn: () =>
      apiClient.get('/inventory/history', {
        params: selectedBranchId ? { branchId: selectedBranchId } : {},
      }),
  });

  const movements = historyQuery.data?.data?.movements || [];

  return (
    <DashboardLayout title="Stock History">
      {historyQuery.isLoading ? (
        <SkeletonTable rows={6} cols={5} />
      ) : historyQuery.isError ? (
        <ErrorState
          title="Could not load stock movements"
          message={historyQuery.error?.message}
          onRetry={() => historyQuery.refetch()}
        />
      ) : movements.length === 0 ? (
        <EmptyState
          icon={History}
          title="No stock movements yet"
          description="Sales, purchases, returns, transfers, and adjustments appear here."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Type</th>
                <th>Notes</th>
                <th className="amount">Delta</th>
                <th className="amount">Balance</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="caption">{formatDateTime(m.createdAt)}</td>
                  <td className="uppercase text-xs font-semibold">{m.type}</td>
                  <td className="caption">{m.notes || '—'}</td>
                  <td
                    className={`amount ${
                      m.quantityDelta < 0 ? 'text-[var(--danger)]' : 'text-[var(--success)]'
                    }`}
                  >
                    {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                  </td>
                  <td className="amount">{m.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
