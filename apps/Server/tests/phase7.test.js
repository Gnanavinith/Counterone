import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { verifyRazorpaySignature } from '../src/modules/payments/payment.service.js';

describe('Phase 7: POS, Invoices, Razorpay Payments, and Returns', () => {
  it('verifies valid Razorpay HMAC-SHA256 payment signatures and rejects tampered ones', () => {
    const secret = 'test_rzp_secret';
    const orderId = 'order_123';
    const paymentId = 'pay_456';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(
      verifyRazorpaySignature({ orderId, paymentId, signature: validSig, keySecret: secret }),
      true
    );
    assert.equal(
      verifyRazorpaySignature({ orderId, paymentId, signature: 'tampered', keySecret: secret }),
      false
    );
  });

  it('rejects unauthenticated requests to /invoices, /payments, and /returns', async () => {
    const app = createApp();
    const [r1, r2, r3] = await Promise.all([
      request(app).get('/api/v1/invoices'),
      request(app).post('/api/v1/payments/razorpay/order').send({ amountPaise: 1000, receipt: 'r1' }),
      request(app).get('/api/v1/returns'),
    ]);

    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
    assert.equal(r3.status, 401);
  });
});
