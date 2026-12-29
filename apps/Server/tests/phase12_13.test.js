import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { syncPushSchema } from '@garment-suite/shared';
import { createApp } from '../src/app.js';

describe('Phase 12 & 13: Offline Sync API', () => {
  it('validates syncPushSchema payload with Zod', () => {
    const valid = syncPushSchema.safeParse({
      deviceId: 'device-A1',
      operations: [
        {
          clientUuid: '550e8400-e29b-41d4-a716-446655440000',
          entity: 'invoice',
          action: 'create',
          payload: { invoiceNumber: 'A1/2627/000001' },
          createdAt: '2026-12-29T00:00:00.000Z',
        },
      ],
    });
    assert.equal(valid.success, true);

    const invalid = syncPushSchema.safeParse({ deviceId: 'd1', operations: [] });
    assert.equal(invalid.success, false);
  });

  it('rejects unauthenticated requests to /sync/push, /sync/pull, and /sync/status', async () => {
    const app = createApp();
    const [r1, r2, r3] = await Promise.all([
      request(app).post('/api/v1/sync/push').send({}),
      request(app).get('/api/v1/sync/pull'),
      request(app).get('/api/v1/sync/status'),
    ]);
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });
});
