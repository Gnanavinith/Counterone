import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { customerSchema } from '@garment-suite/shared';
import { createApp } from '../src/app.js';

describe('Phase 6: Customers, Suppliers, and Purchases', () => {
  it('validates customer payload with Zod', () => {
    const valid = customerSchema.safeParse({
      name: 'Priya Sharma',
      phone: '9876543210',
      email: 'priya@example.com',
    });
    assert.equal(valid.success, true);

    const invalid = customerSchema.safeParse({ name: '', phone: '123' });
    assert.equal(invalid.success, false);
  });

  it('rejects unauthenticated requests to /customers, /suppliers, and /purchases', async () => {
    const app = createApp();
    const [r1, r2, r3] = await Promise.all([
      request(app).get('/api/v1/customers'),
      request(app).get('/api/v1/suppliers'),
      request(app).get('/api/v1/purchases'),
    ]);

    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });
});
