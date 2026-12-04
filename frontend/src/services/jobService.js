import { apiRequest } from './apiClient';

export const jobService = {
  listJobs(domainSlug = '') {
    const query = domainSlug ? `?domain=${encodeURIComponent(domainSlug)}` : '';
    return apiRequest(`/api/jobs${query}`);
  },

  getJob(id) {
    return apiRequest(`/api/jobs/${id}`);
  },
};
