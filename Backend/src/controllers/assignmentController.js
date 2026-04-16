const AssignmentService = require('../services/assignmentService');
const { AppError } = require('../utils/errorHandler');

class AssignmentController {
  static async createAssignment(req, res, next) {
    try {
      // Only Logistics and Admin can create assignments
      if (!['Admin', 'Logistics'].includes(req.user.role)) {
        return next(
          new AppError('Only Admin and Logistics can create assignments', 403)
        );
      }

      // Non-admin users can only create assignments for their base
      if (req.user.role !== 'Admin' && req.body.base !== req.user.base) {
        return next(
          new AppError('You can only create assignments for your own base', 403)
        );
      }

      const assignment = await AssignmentService.createAssignment(
        req.body,
        req.user._id
      );

      return res.status(201).json({
        success: true,
        message: 'Assignment created successfully',
        data: assignment,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssignments(req, res, next) {
    try {
      const filters = {};

      // Non-admin users can only view assignments for their base
      if (req.user.role !== 'Admin') {
        filters.base = req.user.base;
      } else {
        if (req.query.base) filters.base = req.query.base;
      }

      if (req.query.status) filters.status = req.query.status;
      if (req.query.usageType) filters.usageType = req.query.usageType;
      if (req.query.assignedTo) filters.assignedTo = req.query.assignedTo;

      const assignments = await AssignmentService.getAssignments(filters);
      return res.status(200).json({
        success: true,
        count: assignments.length,
        data: assignments,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssignmentById(req, res, next) {
    try {
      const assignment = await AssignmentService.getAssignmentById(
        req.params.id
      );

      // Non-admin users can only view assignments from their base
      if (req.user.role !== 'Admin' && assignment.base !== req.user.base) {
        return next(
          new AppError('You do not have access to this assignment', 403)
        );
      }

      return res.status(200).json({
        success: true,
        data: assignment,
      });
    } catch (error) {
      next(error);
    }
  }

  static async returnAsset(req, res, next) {
    try {
      // Only Logistics and Admin can return assets
      if (!['Admin', 'Logistics'].includes(req.user.role)) {
        return next(
          new AppError('Only Admin and Logistics can return assets', 403)
        );
      }

      const assignment = await AssignmentService.getAssignmentById(
        req.params.id
      );

      // Non-admin users can only return assets from their base
      if (req.user.role !== 'Admin' && assignment.base !== req.user.base) {
        return next(
          new AppError('You do not have permission to return this asset', 403)
        );
      }

      const returnedAssignment = await AssignmentService.returnAsset(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: 'Asset returned successfully',
        data: returnedAssignment,
      });
    } catch (error) {
      next(error);
    }
  }

  static async recordExpenditure(req, res, next) {
    try {
      // Only Logistics and Admin can record expenditure
      if (!['Admin', 'Logistics'].includes(req.user.role)) {
        return next(
          new AppError('Only Admin and Logistics can record expenditure', 403)
        );
      }

      // Non-admin users can only record expenditure for their base
      if (req.user.role !== 'Admin' && req.body.base !== req.user.base) {
        return next(
          new AppError(
            'You can only record expenditure for your own base',
            403
          )
        );
      }

      const expenditure = await AssignmentService.recordExpenditure(
        req.body.assetId,
        req.body.quantity,
        req.body.base,
        req.body.purpose,
        req.user._id
      );

      return res.status(201).json({
        success: true,
        message: 'Expenditure recorded successfully',
        data: expenditure,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssignmentsByBase(req, res, next) {
    try {
      const base = req.params.base || req.user.base;

      // Non-admin users can only view assignments from their own base
      if (req.user.role !== 'Admin' && base !== req.user.base) {
        return next(
          new AppError('You do not have access to this base', 403)
        );
      }

      const filters = {};
      if (req.query.status) filters.status = req.query.status;
      if (req.query.usageType) filters.usageType = req.query.usageType;

      const assignments = await AssignmentService.getAssignmentsByBase(
        base,
        filters
      );

      return res.status(200).json({
        success: true,
        count: assignments.length,
        data: assignments,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssignmentStatistics(req, res, next) {
    try {
      let baseFilter = null;

      // Non-admin users can only view statistics for their base
      if (req.user.role !== 'Admin') {
        baseFilter = req.user.base;
      } else if (req.query.base) {
        baseFilter = req.query.base;
      }

      const stats = await AssignmentService.getAssignmentStatistics(baseFilter);
      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AssignmentController;
