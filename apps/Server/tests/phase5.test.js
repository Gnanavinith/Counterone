import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { productSchema, ROLES } from '@garment-suite/shared';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/modules/auth/token.service.js';

describe('Phase 5: Products, Variants, and Inventory', () => {
  it('validates product & variant payload with Zod', () => {
    const valid = productSchema.safeParse({
      name: 'Classic Cotton Polo',
      hsnCode: '610510',
      gstRatePercent: 12,
      variants: [
        {
          sku: 'POLO-NV-M',
          size: 'M',
          color: 'Navy Blue',
          mrpPaise: 119900,
          sellingPricePaise: 89900,
          costPricePaise: 45000,
        },
      ],
    });
    assert.equal(valid.success, true);

    const invalid = productSchema.safeParse({ name: 'Empty', variants: [] });
    assert.equal(invalid.success, false);
  });

  it('rejects unauthenticated requests to /api/v1/products and /api/v1/inventory', async () => {
    const app = createApp();
    const res1 = await request(app).get('/api/v1/products');
    const res2 = await request(app).get('/api/v1/inventory');
    assert.equal(res1.status, 401);
    assert.equal(res2.status, 401);
  });

  it('enforces RBAC on product creation (accountant blocked with 403)', async () => {
    const app = createApp();
    const token = signAccessToken({
      _id: 'u-acc',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.ACCOUNTANT,
    });

    const res = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Shirt',
        variants: [
          {
            sku: 'SH-1',
            size: 'M',
            color: 'Blue',
            mrpPaise: 100000,
            sellingPricePaise: 80000,
          },
        ],
      });

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });
});
