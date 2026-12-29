import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as notificationService from './notification.service.js';

export const list = asyncHandler(async (req, res) => {
  const notifications = await notificationService.listNotifications(req.tenant.businessId);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notifications fetched',
    data: { notifications },
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllRead(req.tenant.businessId);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'All notifications marked as read',
    data: result,
  });
});
