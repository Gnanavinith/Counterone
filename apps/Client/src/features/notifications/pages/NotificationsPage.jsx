import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { EmptyState, ErrorState } from '@/shared/components/StateViews.jsx';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/features/notifications/services/notificationsApi.js';
import {
  formatTimeAgo,
  getNotificationVisual,
} from '@/features/notifications/utils/notificationHelpers.js';

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const limit = 25;

  const listQuery = useQuery({
    queryKey: ['notifications', 'page', selectedBranchId, filter, page],
    queryFn: () =>
      fetchNotifications({ branchId: selectedBranchId, filter, page, limit }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(selectedBranchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const payload = listQuery.data?.data || {};
  const notifications = payload.notifications || [];
  const unreadCount = payload.unreadCount ?? 0;
  const total = payload.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleOpenItem = (item) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    navigate(item.link || '/notifications');
  };

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const headerAction = (
    <button
      type="button"
      onClick={() => markAllMutation.mutate()}
      disabled={markAllMutation.isPending || unreadCount === 0}
      className="btn btn-primary"
    >
      <CheckCheck size={18} strokeWidth={1.75} />
      Mark all as read
    </button>
  );

  return (
    <DashboardLayout title="Notifications" actions={headerAction}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {['all', 'unread'].map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleFilterChange(tab)}
                  className={`btn min-h-[44px] capitalize ${
                    active ? 'btn-primary' : ''
                  }`}
                >
                  {tab === 'unread' ? `Unread (${unreadCount})` : 'All'}
                </button>
              );
            })}
          </div>
          <span className="caption">
            {total} {total === 1 ? 'notification' : 'notifications'}
          </span>
        </div>

        {listQuery.isLoading ? (
          <div className="card space-y-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="skeleton skeleton-avatar shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton skeleton-text w-2/3" />
                  <div className="skeleton skeleton-text w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : listQuery.isError ? (
          <ErrorState
            message={listQuery.error?.message || 'Unable to fetch notifications'}
            onRetry={() => listQuery.refetch()}
          />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={
              filter === 'unread'
                ? 'No unread notifications'
                : 'No notifications yet'
            }
            description={
              filter === 'unread'
                ? 'Everything in your queue has been read.'
                : 'Alerts for low stock, transfers, approvals, dues, counter mismatches, and cancelled bills appear here.'
            }
            action={
              filter === 'unread' ? (
                <button
                  type="button"
                  onClick={() => handleFilterChange('all')}
                  className="btn"
                >
                  Show all notifications
                </button>
              ) : null
            }
          />
        ) : (
          <div className="card divide-y divide-[var(--border)] p-0 overflow-hidden">
            {notifications.map((item) => {
              const { Icon, tone } = getNotificationVisual(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className={`flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-[var(--bg)] ${
                    item.isRead ? 'opacity-75' : ''
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] ${tone}`}
                  >
                    <Icon size={18} strokeWidth={1.75} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm ${
                          item.isRead ? 'font-medium' : 'font-semibold'
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="caption text-xs">
                          {formatTimeAgo(item.createdAt)}
                        </span>
                        {!item.isRead && (
                          <span
                            aria-label="Unread"
                            className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]"
                          />
                        )}
                      </div>
                    </div>

                    {item.message && (
                      <p className="caption mt-0.5">{item.message}</p>
                    )}

                    <div className="caption mt-1 text-xs">
                      <span>{item.branchName || 'All branches'}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn"
            >
              Previous
            </button>
            <span className="caption">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
