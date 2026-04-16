import api from './api';

const assignmentService = {
  // Create assignment
  create: async (assignmentData) => {
    const response = await api.post('/assignments', assignmentData);
    return response.data;
  },

  // Get all assignments
  getAll: async (filters = {}) => {
    const response = await api.get('/assignments', { params: filters });
    return response.data;
  },

  // Get assignment by ID
  getById: async (assignmentId) => {
    const response = await api.get(`/assignments/${assignmentId}`);
    return response.data;
  },

  // Get assignments by base
  getByBase: async (base, filters = {}) => {
    const response = await api.get(`/assignments/base/${base}`, { params: filters });
    return response.data;
  },

  // Return asset
  return: async (assignmentId, returnData) => {
    const response = await api.put(`/assignments/${assignmentId}/return`, returnData);
    return response.data;
  },

  // Record expenditure
  recordExpenditure: async (expenditureData) => {
    const response = await api.post('/assignments/expenditure/record', expenditureData);
    return response.data;
  },

  // Get assignment statistics
  statistics: async (filters = {}) => {
    const response = await api.get('/assignments/statistics/summary', { params: filters });
    return response.data;
  },

  // Backward-compatible aliases
  createAssignment: async (assignmentData) => assignmentService.create(assignmentData),
  getAssignments: async (filters = {}) => assignmentService.getAll(filters),
  getAssignmentById: async (assignmentId) => assignmentService.getById(assignmentId),
  getAssignmentsByBase: async (base, filters = {}) => assignmentService.getByBase(base, filters),
  returnAsset: async (assignmentId, returnData) => assignmentService.return(assignmentId, returnData),
  getAssignmentStatistics: async (filters = {}) => assignmentService.statistics(filters),
};

export default assignmentService;
