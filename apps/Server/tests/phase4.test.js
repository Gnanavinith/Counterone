import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  buildWelcomeEmail,
  buildPasswordResetEmail,
  buildInvoiceEmail,
  buildLowStockEmail,
} from '../src/services/emailTemplates.js';
import { sendEmail } from '../src/services/email.service.js';
import { createUploadSignature } from '../src/modules/uploads/upload.service.js';

describe('Phase 4: Gmail SMTP & Cloudinary Integration', () => {
  it('renders HTML and plain-text email templates', () => {
    const welcome = buildWelcomeEmail({ name: 'Aravind', businessName: 'Apex Retail' });
    assert.match(welcome.subject, /Welcome to Garment Suite/);
    assert.match(welcome.html, /Apex Retail/);
    assert.ok(welcome.text.includes('Apex Retail'));

    const reset = buildPasswordResetEmail({ name: 'Aravind', resetUrl: 'https://app.test/reset' });
    assert.match(reset.html, /https:\/\/app\.test\/reset/);

    const inv = buildInvoiceEmail({
      customerName: 'Priya',
      invoiceNumber: '#INV-1',
      totalFormatted: '₹1,200.00',
    });
    assert.match(inv.html, /#INV-1/);

    const low = buildLowStockEmail({
      branchName: 'Main Flagship',
      items: [{ name: 'Polo', sku: 'POLO-1', qty: 2 }],
    });
    assert.match(low.html, /POLO-1/);
  });

  it('skips email safely when SMTP credentials are not set', async () => {
    const res = await sendEmail({
      to: 'test@example.com',
      subject: 'Test',
      text: 'Hello',
      html: '<p>Hello</p>',
    });
    assert.equal(res.skipped, true);
  });

  it('generates tenant-scoped Cloudinary upload signature and rejects invalid folders', () => {
    const sig = createUploadSignature({
      businessId: 'tenant-123',
      folder: 'products',
      apiSecret: 'test-secret',
    });
    assert.equal(sig.folder, 'garment-suite/tenants/tenant-123/products');
    assert.ok(sig.signature);
    assert.ok(sig.publicId.startsWith('products_'));

    assert.throws(
      () =>
        createUploadSignature({
          businessId: 'tenant-123',
          folder: 'invalid-folder',
          apiSecret: 'test-secret',
        }),
      /Invalid upload folder/
    );
  });

  it('rejects unauthenticated upload signature requests with 401', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/v1/uploads/signature')
      .send({ folder: 'products' });
    assert.equal(res.status, 401);
  });
});
