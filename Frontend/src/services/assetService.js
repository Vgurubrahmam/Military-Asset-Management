import api from './api';

const assetService = {
  // Create asset
  create: async (assetData) => {
    const response = await api.post('/assets', assetData);
    return response.data;
  },

  // Get all assets
  getAll: async (filters = {}) => {
    const response = await api.get('/assets', { params: filters });
    return response.data;
  },

  // Get asset by ID
  getById: async (assetId) => {
    const response = await api.get(`/assets/${assetId}`);
    return response.data;
  },

  // Get assets by base
  getAssetsByBase: async (base) => {
    const response = await api.get(`/assets/base/${base}`);
    return response.data;
  },

  // Update asset
  update: async (assetId, assetData) => {
    const response = await api.put(`/assets/${assetId}`, assetData);
    return response.data;
  },

  // Delete asset (Admin only)
  delete: async (assetId) => {
    const response = await api.delete(`/assets/${assetId}`);
    return response.data;
  },

  // Get asset statistics
  statistics: async (filters = {}) => {
    const response = await api.get('/assets/statistics/summary', { params: filters });
    return response.data;
  },

  // Backward-compatible aliases
  createAsset: async (assetData) => assetService.create(assetData),
  getAssets: async (filters = {}) => assetService.getAll(filters),
  getAssetById: async (assetId) => assetService.getById(assetId),
  updateAsset: async (assetId, assetData) => assetService.update(assetId, assetData),
  deleteAsset: async (assetId) => assetService.delete(assetId),
  getAssetStatistics: async (filters = {}) => assetService.statistics(filters),
};

export default assetService;
