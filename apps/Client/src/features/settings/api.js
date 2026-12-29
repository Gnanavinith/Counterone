import { apiClient } from '../../lib/axios.js';

export const settingsApi = {
  get: () => apiClient.get('/settings'),
  update: (payload) => apiClient.patch('/settings', payload),
  getBusiness: () => apiClient.get('/businesses/me'),
  updateBusiness: (payload) => apiClient.patch('/businesses/me', payload),
};
