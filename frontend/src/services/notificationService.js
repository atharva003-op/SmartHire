import { apiRequest } from './apiClient';

export const notificationService = {
  list() {
    return apiRequest('/api/notifications');
  },

  markRead(id) {
    return apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
  },
};
