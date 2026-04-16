import api from './api';

const transferService = {
  // Initiate transfer
  initiate: async (transferData) => {
    const response = await api.post('/transfers', transferData);
    return response.data;
  },

  // Get all transfers
  getAll: async (filters = {}) => {
    const response = await api.get('/transfers', { params: filters });
    return response.data;
  },

  // Get transfer by ID
  getById: async (transferId) => {
    const response = await api.get(`/transfers/${transferId}`);
    return response.data;
  },

  // Get transfer history for asset
  getHistory: async (assetId) => {
    const response = await api.get(`/transfers/history/${assetId}`);
    return response.data;
  },

  // Approve transfer (Admin only)
  approve: async (transferId) => {
    const response = await api.put(`/transfers/${transferId}/approve`);
    return response.data;
  },

  // Cancel transfer
  cancel: async (transferId, reason) => {
    const response = await api.put(`/transfers/${transferId}/cancel`, { reason });
    return response.data;
  },

  // Backward-compatible aliases
  initiateTransfer: async (transferData) => transferService.initiate(transferData),
  getTransfers: async (filters = {}) => transferService.getAll(filters),
  getTransferById: async (transferId) => transferService.getById(transferId),
  getTransferHistory: async (assetId) => transferService.getHistory(assetId),
  approveTransfer: async (transferId) => transferService.approve(transferId),
  cancelTransfer: async (transferId, reason) => transferService.cancel(transferId, reason),
};

export default transferService;
