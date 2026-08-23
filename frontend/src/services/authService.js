import api from './api';

export const authService = {
  async register(data) {
    return api.post('/auth/register/', data);
  },

  async login(credentials) {
    return api.post('/auth/login/', credentials);
  },

  async logout() {
    try {
      await api.post('/auth/logout/');
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  },

  async getProfile() {
    return api.get('/auth/profile/');
  },

  async updateProfile(profileData) {
    return api.put('/auth/profile/', profileData);
  },
};
