import { apiRequest } from './apiClient';

export const resumeService = {
  getStatus() {
    return apiRequest('/api/resumes/status');
  },
};
