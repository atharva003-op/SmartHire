import { apiRequest } from './apiClient';

export const dashboardService = {
  getFresherDashboard() {
    return apiRequest('/api/fresher/dashboard');
  },

  getFresherProfile() {
    return apiRequest('/api/fresher/profile');
  },

  updateFresherProfile(payload) {
    return apiRequest('/api/fresher/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  getHRDashboard() {
    return apiRequest('/api/hr/dashboard');
  },
};
