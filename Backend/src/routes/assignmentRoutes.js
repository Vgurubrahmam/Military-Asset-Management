const express = require('express');
const router = express.Router();
const AssignmentController = require('../controllers/assignmentController');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  validateAssignment,
  validate,
} = require('../middleware/validation');

// All assignment routes require authentication
router.use(authMiddleware);

// Create assignment (Admin and Logistics)
router.post(
  '/',
  authorize('Admin', 'Logistics'),
  validateAssignment,
  validate,
  AssignmentController.createAssignment
);

// Get all assignments
router.get('/', AssignmentController.getAssignments);

// Get assignments statistics
router.get('/statistics/summary', AssignmentController.getAssignmentStatistics);

// Get assignments by base
router.get('/base/:base', AssignmentController.getAssignmentsByBase);

// Get single assignment
router.get('/:id', AssignmentController.getAssignmentById);

// Return asset (Admin and Logistics)
router.put(
  '/:id/return',
  authorize('Admin', 'Logistics'),
  AssignmentController.returnAsset
);

// Record expenditure (Admin and Logistics)
router.post(
  '/expenditure/record',
  authorize('Admin', 'Logistics'),
  AssignmentController.recordExpenditure
);

module.exports = router;
