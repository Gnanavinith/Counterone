import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { ROLES } from '@garment-suite/shared';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/modules/auth/token.service.js';

describe('Phase 9: Reports, GST, and Accounting', () => {
  it('rejects unauthenticated requests to /reports and /accounting', async () => {
    const app = createApp();
    const [r1, r2] = await Promise.all([
      request(app).get('/api/v1/reports/dashboard'),
      request(app).get('/api/v1/accounting/gst-summary'),
    ]);
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
  });

  it('blocks cashier from accessing accounting GST summary with 403', async () => {
    const app = createApp();
    const token = signAccessToken({
      _id: 'u-cashier',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.CASHIER,
    });
    const res = await request(app)
      .get('/api/v1/accounting/gst-summary')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 403);
  });
});
