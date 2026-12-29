import { apiClient } from '@/shared/services/axios.js';

export function fetchUnreadCount(branchId) {
  return apiClient.get('/notifications/unread-count', {
    params: { branchId: branchId || undefined },
  });
}

export function fetchNotifications({ branchId, filter = 'all', page = 1, limit = 20 } = {}) {
  return apiClient.get('/notifications', {
    params: {
      branchId: branchId || undefined,
      filter,
      page,
      limit,
    },
  });
}

export function markNotificationRead(id) {
  return apiClient.patch(`/notifications/${id}/read`);
}

export function markAllNotificationsRead(branchId) {
  return apiClient.patch('/notifications/read-all', null, {
    params: { branchId: branchId || undefined },
  });
}
