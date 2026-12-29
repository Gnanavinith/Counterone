import { apiClient } from '../../lib/axios.js';

export const productsApi = {
  list: (params) => apiClient.get('/products', { params }),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (payload) => apiClient.post('/products', payload),
  remove: (id) => apiClient.delete(`/products/${id}`),
};
