import { apiRequest } from './apiClient';

export const domainService = {
  listDomains() {
    return apiRequest('/api/jobs/domains');
  },

  getDomainCandidates(slug) {
    return apiRequest(`/api/hr/domains/${encodeURIComponent(slug)}/candidates`);
  },
};
