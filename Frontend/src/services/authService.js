import api from './api';

const authService = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Get all users (Admin only)
  getAllUsers: async (filters = {}) => {
    const response = await api.get('/auth/users', { params: filters });
    return response.data;
  },

  // Update user
  updateUser: async (userId, userData) => {
    const response = await api.put(`/auth/users/${userId}`, userData);
    return response.data;
  },

  // Deactivate user (Admin only)
  deactivateUser: async (userId) => {
    const response = await api.put(`/auth/users/${userId}/deactivate`);
    return response.data;
  },
};

export default authService;
