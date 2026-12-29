import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { Payment } from './payment.model.js';
import { Invoice } from '../billing/invoice.model.js';

export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
  keySecret = env.razorpay.keySecret,
}) {
  if (!keySecret) {
    throw new ApiError(503, 'Razorpay is not configured');
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return expected === signature;
}

export async function createRazorpayOrder({ amountPaise, receipt }) {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new ApiError(503, 'Razorpay credentials not configured');
  }

  const auth = Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: String(receipt).slice(0, 40),
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(502, data.error?.description || 'Failed to create Razorpay order');
  }

  return {
    orderId: data.id,
    amountPaise: data.amount,
    currency: data.currency,
    keyId: env.razorpay.keyId,
  };
}

export async function recordPayment(businessId, userId, payload) {
  const existing = await Payment.findOne({ businessId, clientUuid: payload.clientUuid });
  if (existing) {
    throw new ApiError(409, 'Duplicate payment: clientUuid already processed');
  }

  const invoice = await Invoice.findOne({ _id: payload.invoiceId, businessId });
  if (!invoice) throw new ApiError(404, 'Invoice not found');

  const payment = await Payment.create({
    businessId,
    clientUuid: payload.clientUuid,
    invoiceId: invoice._id,
    method: payload.method,
    amountPaise: payload.amountPaise,
    reference: payload.reference,
    paidAt: payload.paidAt ? new Date(payload.paidAt) : new Date(),
    createdBy: userId,
  });

  invoice.paidPaise += payload.amountPaise;
  invoice.status =
    invoice.paidPaise >= invoice.grandTotalPaise ? 'paid' : 'partially_paid';
  await invoice.save();

  return { payment: payment.toJSON(), invoice: invoice.toJSON() };
}
