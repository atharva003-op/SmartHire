import { apiRequest } from './apiClient';

export const aiService = {
  getStatus() {
    return apiRequest('/api/ai/status');
  },

  getRankingStatus() {
    return apiRequest('/api/ranking/status');
  },
};
