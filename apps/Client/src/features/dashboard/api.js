import { apiClient } from '../../lib/axios.js';

export const dashboardApi = {
  getSummary: (params) => apiClient.get('/reports/dashboard', { params }),
};
