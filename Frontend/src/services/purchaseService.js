import api from './api';

const purchaseService = {
  // Create a new purchase order
  create: async (purchaseData) => {
    const response = await api.post('/purchases', purchaseData);
    return response.data;
  },

  // Get all purchases (filtered by role on backend)
  getAll: async (filters = {}) => {
    const response = await api.get('/purchases', { params: filters });
    return response.data;
  },

  // Get a single purchase by ID
  getById: async (purchaseId) => {
    const response = await api.get(`/purchases/${purchaseId}`);
    return response.data;
  },

  // Approve a purchase (Admin only)
  approve: async (purchaseId) => {
    const response = await api.put(`/purchases/${purchaseId}/approve`);
    return response.data;
  },

  // Mark purchase as received — updates asset stock
  receive: async (purchaseId) => {
    const response = await api.put(`/purchases/${purchaseId}/receive`);
    return response.data;
  },

  // Cancel a purchase
  cancel: async (purchaseId, reason) => {
    const response = await api.put(`/purchases/${purchaseId}/cancel`, { reason });
    return response.data;
  },

  // Get purchase statistics
  statistics: async (filters = {}) => {
    const response = await api.get('/purchases/statistics/summary', { params: filters });
    return response.data;
  },
};

export default purchaseService;
