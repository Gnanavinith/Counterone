import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { ApiError } from '../../utils/ApiError.js';
import * as paymentService from './payment.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await paymentService.createRazorpayOrder(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Razorpay order created', data: order });
});

export const verifyOrder = asyncHandler(async (req, res) => {
  const valid = paymentService.verifyRazorpaySignature(req.body);
  if (!valid) {
    throw new ApiError(400, 'Invalid Razorpay payment signature');
  }
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Razorpay payment verified',
    data: { verified: true },
  });
});

export const create = asyncHandler(async (req, res) => {
  const result = await paymentService.recordPayment(
    req.tenant.businessId,
    req.user.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 201, message: 'Payment recorded', data: result });
});
