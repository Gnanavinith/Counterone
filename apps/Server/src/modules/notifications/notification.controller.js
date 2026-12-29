import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as notificationService from './notification.service.js';

export const list = asyncHandler(async (req, res) => {
  const result = await notificationService.listNotifications({
    businessId: req.tenant.businessId,
    tenant: req.tenant,
    userId: req.user.id,
    role: req.user.role,
    branchId: req.query.branchId,
    filter: req.query.filter === 'unread' ? 'unread' : 'all',
    page: req.query.page,
    limit: req.query.limit,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notifications fetched',
    data: result,
  });
});

export const unreadCount = asyncHandler(async (req, res) => {
  const result = await notificationService.getUnreadCount({
    businessId: req.tenant.businessId,
    tenant: req.tenant,
    userId: req.user.id,
    role: req.user.role,
    branchId: req.query.branchId,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Unread count fetched',
    data: result,
  });
});

export const markRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markNotificationRead({
    businessId: req.tenant.businessId,
    tenant: req.tenant,
    userId: req.user.id,
    role: req.user.role,
    notificationId: req.params.id,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notification marked as read',
    data: result,
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllRead({
    businessId: req.tenant.businessId,
    tenant: req.tenant,
    userId: req.user.id,
    role: req.user.role,
    branchId: req.query.branchId,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'All notifications marked as read',
    data: result,
  });
});
