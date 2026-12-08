
import { apiRequest, apiDownload } from './apiClient';

export const resumeService = {
  getStatus() {
    return apiRequest('/api/resumes/status');
  },

  getResumes() {
    return apiRequest('/api/resumes/');
  },

  uploadResume(file) {
    const formData = new FormData();
    formData.append('resume', file);

    return apiRequest('/api/resumes/upload', {
      method: 'POST',
      body: formData,
    });
  },

  downloadResume(id) {
    return apiDownload(`/api/resumes/download/${id}`);
  },

  deleteResume(id) {
    return apiRequest(`/api/resumes/${id}`, {
      method: 'DELETE',
    });
  },
};
