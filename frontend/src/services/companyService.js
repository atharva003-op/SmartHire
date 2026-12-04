import { apiRequest } from './apiClient';

export const companyService = {
  listCompanies() {
    return apiRequest('/api/companies');
  },

  getCompany(id) {
    return apiRequest(`/api/companies/${id}`);
  },
};
