import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { swaggerSpec } from '../src/docs/swagger.config.js';

describe('Swagger / OpenAPI Documentation', () => {
  const app = createApp();

  it('loads valid OpenAPI 3.0.3 specification', () => {
    assert.equal(swaggerSpec.openapi, '3.0.3');
    assert.equal(swaggerSpec.info.title, 'Garment Suite API');
    assert.ok(swaggerSpec.components?.securitySchemes?.bearerAuth);
    assert.ok(Object.keys(swaggerSpec.paths || {}).length >= 20);
  });

  it('serves /api-docs.json with OpenAPI JSON', async () => {
    const res = await request(app).get('/api-docs.json');
    assert.equal(res.status, 200);
    assert.equal(res.body.openapi, '3.0.3');
    assert.ok(res.body.paths['/auth/login']);
    assert.ok(res.body.paths['/invoices']);
  });

  it('serves /api-docs Swagger UI HTML', async () => {
    const res = await request(app).get('/api-docs/');
    assert.equal(res.status, 200);
    assert.match(res.text, /swagger-ui/i);
  });

  it('keeps public auth endpoints without bearerAuth and protects private endpoints', () => {
    const loginOp = swaggerSpec.paths['/auth/login'].post;
    assert.equal(loginOp.security, undefined);

    const invoicesOp = swaggerSpec.paths['/invoices'].get;
    assert.deepEqual(invoicesOp.security, [{ bearerAuth: [] }]);
  });
});
