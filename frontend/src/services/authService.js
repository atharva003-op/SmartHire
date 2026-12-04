import { apiRequest } from './apiClient';

export const authService = {
  signupFresher(payload) {
    return apiRequest('/api/auth/signup/fresher', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  signupHR(payload) {
    return apiRequest('/api/auth/signup/hr', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(email, password) {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  logout() {
    return apiRequest('/api/auth/logout', { method: 'POST' });
  },

  me() {
    return apiRequest('/api/auth/me');
  },

  forgotPassword(email) {
    return apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(token, newPassword) {
    return apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password: newPassword }),
    });
  },
};
