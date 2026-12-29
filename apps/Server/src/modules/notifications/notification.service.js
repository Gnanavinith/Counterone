import { Notification } from './notification.model.js';

export async function listNotifications(businessId) {
  const rows = await Notification.find({ businessId }).sort({ createdAt: -1 }).limit(50);
  return rows.map((n) => n.toJSON());
}

export async function markAllRead(businessId) {
  await Notification.updateMany({ businessId, isRead: false }, { isRead: true });
  return { markedAllRead: true };
}
