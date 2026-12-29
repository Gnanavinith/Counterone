import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { ROLES } from '@garment-suite/shared';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/modules/auth/token.service.js';

describe('Phase 10: Employees and Settings', () => {
  it('rejects unauthenticated requests to /employees and /settings', async () => {
    const app = createApp();
    const [r1, r2] = await Promise.all([
      request(app).get('/api/v1/employees'),
      request(app).get('/api/v1/settings'),
    ]);
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
  });

  it('blocks cashier from managing employees or updating settings with 403', async () => {
    const app = createApp();
    const token = signAccessToken({
      _id: 'u-cashier',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.CASHIER,
    });

    const [r1, r2] = await Promise.all([
      request(app).get('/api/v1/employees').set('Authorization', `Bearer ${token}`),
      request(app)
        .patch('/api/v1/settings')
        .set('Authorization', `Bearer ${token}`)
        .send({ invoicePrefix: 'XX' }),
    ]);

    assert.equal(r1.status, 403);
    assert.equal(r2.status, 403);
  });
});
