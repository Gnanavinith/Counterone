import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { createRateLimiter } from '../src/middleware/rateLimit.js';
import { validate } from '../src/middleware/validate.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

describe('Phase 2: Backend Foundation & Security', () => {
  it('validates environment configuration and fails fast in production without MONGODB_URI', () => {
    const devConfig = parseEnv({ NODE_ENV: 'development', PORT: '4000' });
    assert.equal(devConfig.port, 4000);
    assert.equal(devConfig.nodeEnv, 'development');

    assert.throws(
      () => parseEnv({ NODE_ENV: 'production', PORT: '4000' }),
      /MONGODB_URI is required in production/
    );
  });

  it('rejects empty database connection URI', async () => {
    await assert.rejects(() => connectDatabase(''), /Database connection URI is required/);
  });

  it('responds to GET /api/v1/health with standard success format', async () => {
    const app = createApp();
    const res = await request(app).get('/api/v1/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'Service is healthy');
    assert.equal(res.body.data.status, 'ok');
    assert.ok(res.body.data.database);
    assert.ok(res.body.data.version);
    assert.ok(res.headers['x-request-id']);
  });

  it('returns standardized 404 for unknown routes', async () => {
    const app = createApp();
    const res = await request(app).get('/api/v1/does-not-exist');

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
    assert.deepEqual(res.body.errors, []);
  });

  it('returns standardized 400 validation errors from validate middleware', async () => {
    const app = createApp();
    const schema = z.object({ name: z.string().min(2) });
    app.post('/test-validate', validate(schema), (_req, res) => res.json({ ok: true }));
    app.use(errorHandler);

    // Express router order: mount before notFound in a dedicated mini app or test middleware directly
    let capturedErr = null;
    validate(schema)({ body: { name: 'A' } }, {}, (err) => {
      capturedErr = err;
    });
    assert.equal(capturedErr.statusCode, 400);
    assert.equal(capturedErr.message, 'Validation failed');
    assert.equal(capturedErr.errors[0].field, 'name');
  });

  it('enforces CORS allowlist', async () => {
    const app = createApp();

    const allowed = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'http://localhost:5173');
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5173');

    const blocked = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://evil.example.com');
    assert.equal(blocked.status, 403);
    assert.equal(blocked.body.success, false);
  });

  it('enforces rate limiting with 429 response', async () => {
    const app = createApp({
      rateLimiter: createRateLimiter({ windowMs: 60_000, max: 2 }),
    });

    const r1 = await request(app).get('/api/v1/health');
    const r2 = await request(app).get('/api/v1/health');
    const r3 = await request(app).get('/api/v1/health');

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);
    assert.equal(r3.body.success, false);
  });
});
