import { apiClient } from '../../lib/axios.js';

export const invoicesApi = {
  list: (params) => apiClient.get('/invoices', { params }),
  getById: (id) => apiClient.get(`/invoices/${id}`),
  create: (payload) => apiClient.post('/invoices', payload),
  recordPayment: (payload) => apiClient.post('/payments', payload),
  createRazorpayOrder: (payload) => apiClient.post('/payments/razorpay/order', payload),
  verifyRazorpayOrder: (payload) => apiClient.post('/payments/razorpay/verify', payload),
};
