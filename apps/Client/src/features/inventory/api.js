import { apiClient } from '../../lib/axios.js';

export const inventoryApi = {
  list: (params) => apiClient.get('/inventory', { params }),
  adjust: (payload) => apiClient.post('/inventory/adjust', payload),
  history: (params) => apiClient.get('/inventory/history', { params }),
};
