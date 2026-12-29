import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { ROLES, PERMISSIONS } from '@garment-suite/shared';
import { createApp } from '../src/app.js';
import { signAccessToken, verifyAccessToken } from '../src/modules/auth/token.service.js';
import { authenticate } from '../src/middleware/authenticate.js';
import { authorize } from '../src/middleware/authorize.js';
import { tenantScope } from '../src/middleware/tenantScope.js';

describe('Phase 3: Auth, Tenant Scope, and RBAC', () => {
  it('signs and verifies JWT access tokens with tenant and role claims', () => {
    const token = signAccessToken({
      _id: 'user-123',
      businessId: 'biz-456',
      branchIds: ['br-1'],
      role: ROLES.OWNER,
    });
    const decoded = verifyAccessToken(token);
    assert.equal(decoded.sub, 'user-123');
    assert.equal(decoded.businessId, 'biz-456');
    assert.deepEqual(decoded.branchIds, ['br-1']);
    assert.equal(decoded.role, ROLES.OWNER);
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const app = createApp();
    const res1 = await request(app).get('/api/v1/auth/me');
    const res2 = await request(app).get('/api/v1/businesses/me');
    const res3 = await request(app).get('/api/v1/branches');

    assert.equal(res1.status, 401);
    assert.equal(res2.status, 401);
    assert.equal(res3.status, 401);
  });

  it('attaches req.user in authenticate middleware for valid Bearer token', () => {
    const token = signAccessToken({
      _id: 'u1',
      businessId: 'b1',
      branchIds: ['br1'],
      role: ROLES.CASHIER,
    });
    const req = { headers: { authorization: `Bearer ${token}` } };
    let nextErr = null;
    authenticate(req, {}, (err) => {
      nextErr = err || null;
    });
    assert.equal(nextErr, null);
    assert.equal(req.user.id, 'u1');
    assert.equal(req.user.businessId, 'b1');
    assert.equal(req.user.role, ROLES.CASHIER);
  });

  it('enforces RBAC permissions in authorize middleware', () => {
    const cashierReq = { user: { role: ROLES.CASHIER } };
    let errCashier = null;
    authorize(PERMISSIONS.BUSINESS_MANAGE)(cashierReq, {}, (err) => {
      errCashier = err || null;
    });
    assert.equal(errCashier.statusCode, 403);

    const ownerReq = { user: { role: ROLES.OWNER } };
    let errOwner = null;
    authorize(PERMISSIONS.BUSINESS_MANAGE)(ownerReq, {}, (err) => {
      errOwner = err || null;
    });
    assert.equal(errOwner, null);
  });

  it('prevents cross-tenant access in tenantScope middleware', () => {
    const req = {
      user: { businessId: 'tenant-A', branchIds: ['br-1'] },
      params: { businessId: 'tenant-B' },
    };
    let err = null;
    tenantScope(req, {}, (e) => {
      err = e || null;
    });
    assert.equal(err.statusCode, 403);
    assert.match(err.message, /Cross-tenant access is forbidden/);
  });
});
