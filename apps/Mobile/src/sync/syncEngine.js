import { apiRequest } from '../services/apiClient.js';
import { getPendingOperations, markSynced, markFailed } from '../db/repositories/outbox.repo.js';

export async function pushOutbox(deviceId = 'mobile-pos') {
  const pending = await getPendingOperations(50);
  if (pending.length === 0) return { pushed: 0 };

  const operations = pending.map((row) => ({
    clientUuid: row.client_uuid,
    entity: row.entity,
    action: row.action,
    payload: JSON.parse(row.payload_json),
    createdAt: row.created_at,
  }));

  const res = await apiRequest('/sync/push', {
    method: 'POST',
    deviceId,
    body: { deviceId, operations },
  });

  for (const item of res.data.results) {
    if (item.status === 'applied' || item.status === 'duplicate') {
      await markSynced(item.clientUuid);
    } else {
      await markFailed(item.clientUuid, item.error || 'Sync failed');
    }
  }

  return { pushed: res.data.results.length };
}

export async function pullUpdates(since) {
  const query = since ? `?since=${encodeURIComponent(since)}` : '';
  return apiRequest(`/sync/pull${query}`);
}
