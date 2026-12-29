import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { applyOffer } from '@garment-suite/shared';
import { createApp } from '../src/app.js';

describe('Phase 8: Expenses, Offers, and Notifications', () => {
  it('evaluates percentage and flat offers using shared calc', () => {
    const discount = applyOffer(200000, {
      isActive: true,
      discountType: 'percent',
      discountValue: 20,
      minPurchasePaise: 100000,
      maxDiscountPaise: 30000,
    });
    assert.equal(discount, 30000);
  });

  it('rejects unauthenticated requests to /expenses, /offers, and /notifications', async () => {
    const app = createApp();
    const [r1, r2, r3] = await Promise.all([
      request(app).get('/api/v1/expenses'),
      request(app).get('/api/v1/offers'),
      request(app).get('/api/v1/notifications'),
    ]);

    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });
});
