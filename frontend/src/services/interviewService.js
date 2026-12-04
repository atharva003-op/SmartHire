import { apiRequest } from './apiClient';

export const interviewService = {
  getStatus() {
    return apiRequest('/api/interviews/status');
  },
};
