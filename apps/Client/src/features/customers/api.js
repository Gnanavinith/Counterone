import { apiClient } from '../../lib/axios.js';

export const customersApi = {
  list: (params) => apiClient.get('/customers', { params }),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (payload) => apiClient.post('/customers', payload),
  update: (id, payload) => apiClient.patch(`/customers/${id}`, payload),
};
