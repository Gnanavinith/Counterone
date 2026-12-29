import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, RefreshCw, X } from 'lucide-react';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/features/notifications/services/notificationsApi.js';
import {
  formatTimeAgo,
  getNotificationVisual,
} from '@/features/notifications/utils/notificationHelpers.js';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count', selectedBranchId],
    queryFn: () => fetchUnreadCount(selectedBranchId),
    refetchInterval: 60_000,
  });

  const listQuery = useQuery({
    queryKey: ['notifications', 'list', selectedBranchId, filter],
    queryFn: () => fetchNotifications({ branchId: selectedBranchId, filter, limit: 15 }),
    enabled: open,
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

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const unreadCount = unreadQuery.data?.data?.unreadCount ?? 0;
  const badgeText = unreadCount > 9 ? '9+' : String(unreadCount);
  const notifications = listQuery.data?.data?.notifications || [];

  const handleItemClick = (item) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setOpen(false);
    navigate(item.link || '/notifications');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Notifications (${badgeText} unread)`
            : 'Notifications'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className="btn relative min-h-[44px] min-w-[44px] px-2.5"
      >
        <Bell size={18} strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[11px] font-bold leading-none text-white"
          >
            {badgeText}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications panel"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--surface)] md:absolute md:inset-auto md:right-0 md:top-full md:mt-2 md:h-auto md:max-h-[34rem] md:w-96 md:rounded-xl md:border md:border-[var(--border)] md:shadow-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="h3">Notifications</h2>
              {unreadCount > 0 && (
                <span className="badge text-[var(--primary)]">{badgeText}</span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => markAllMutation.mutate()}
                disabled={markAllMutation.isPending || unreadCount === 0}
                className="btn min-h-[44px] px-2.5 text-xs"
              >
                <CheckCheck size={16} strokeWidth={1.75} />
                Mark all read
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="btn min-h-[44px] min-w-[44px] px-2 md:hidden"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-2">
            {['all', 'unread'].map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold capitalize transition-colors ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                      : 'text-[var(--muted)] hover:bg-[var(--bg)]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)]">
            {listQuery.isLoading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="skeleton skeleton-avatar shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton skeleton-text w-3/4" />
                      <div className="skeleton skeleton-text w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listQuery.isError ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <p className="caption">
                  {listQuery.error?.message || 'Unable to load notifications'}
                </p>
                <button
                  type="button"
                  onClick={() => listQuery.refetch()}
                  className="btn mt-3 min-h-[44px]"
                >
                  <RefreshCw size={18} strokeWidth={1.75} />
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)]">
                  <Bell size={18} strokeWidth={1.75} />
                </div>
                <p className="h3">
                  {filter === 'unread' ? 'All caught up' : 'No notifications yet'}
                </p>
                <p className="caption mt-1">
                  {filter === 'unread'
                    ? 'You have no unread alerts right now.'
                    : 'Alerts for stock, transfers, bills, and dues appear here.'}
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const { Icon, tone } = getNotificationVisual(item.type);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg)] ${
                      item.isRead ? 'opacity-75' : ''
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] ${tone}`}
                    >
                      <Icon size={18} strokeWidth={1.75} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm leading-snug ${
                            item.isRead ? 'font-medium' : 'font-semibold'
                          }`}
                        >
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span
                            aria-label="Unread"
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]"
                          />
                        )}
                      </div>

                      {item.message && (
                        <p className="caption mt-0.5 truncate">{item.message}</p>
                      )}

                      <div className="caption mt-1 flex items-center gap-2 text-xs">
                        <span>{item.branchName || 'All branches'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimeAgo(item.createdAt)}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-[var(--border)] p-2">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="btn w-full min-h-[44px] justify-center border-0 text-sm text-[var(--primary)] hover:bg-[var(--bg)]"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
