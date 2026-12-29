import { getDatabase } from '../client.js';

export async function enqueueOperation({ clientUuid, entity, action, payload }) {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR IGNORE INTO outbox (client_uuid, entity, action, payload_json, status, created_at)
     VALUES (?, ?, ?, ?, 'pending', ?)`,
    [clientUuid, entity, action, JSON.stringify(payload), new Date().toISOString()]
  );
}

export async function getPendingOperations(limit = 50) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT * FROM outbox WHERE status IN ('pending', 'failed') ORDER BY created_at ASC LIMIT ?`,
    [limit]
  );
}

export async function markSynced(clientUuid) {
  const db = await getDatabase();
  await db.runAsync(`UPDATE outbox SET status = 'synced', last_error = NULL WHERE client_uuid = ?`, [
    clientUuid,
  ]);
}

export async function markFailed(clientUuid, errorMessage) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE outbox SET status = 'failed', retry_count = retry_count + 1, last_error = ? WHERE client_uuid = ?`,
    [errorMessage, clientUuid]
  );
}
