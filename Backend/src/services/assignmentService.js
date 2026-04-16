const Assignment = require('../models/Assignment');
const Asset = require('../models/Asset');
const { AppError } = require('../utils/errorHandler');
const AssetService = require('./assetService');

class AssignmentService {
  static async createAssignment(assignmentData, userId) {
    // Verify asset exists
    const asset = await Asset.findById(assignmentData.assetId);
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    // Verify asset is in the correct base
    if (asset.base !== assignmentData.base) {
      throw new AppError('Asset is not in the specified base', 400);
    }

    // Check if sufficient quantity is available
    if (asset.quantity < assignmentData.quantity) {
      throw new AppError(
        `Insufficient quantity. Available: ${asset.quantity}`,
        400
      );
    }

    const assignment = new Assignment({
      ...assignmentData,
      assetName: asset.assetName,
      recordedBy: userId,
      status: assignmentData.usageType === 'Expenditure' ? 'Expired' : 'Active',
    });

    await assignment.save();

    // Reduce asset quantity based on usage type
    if (
      assignmentData.usageType === 'Expenditure' ||
      assignmentData.usageType === 'Consumption'
    ) {
      // Permanently reduce quantity for expenditure/consumption
      await AssetService.updateAssetQuantity(
        assignmentData.assetId,
        -assignmentData.quantity
      );
    }

    return assignment;
  }

  static async getAssignmentById(assignmentId) {
    const assignment = await Assignment.findById(assignmentId)
      .populate('recordedBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!assignment) {
      throw new AppError('Assignment not found', 404);
    }

    return assignment;
  }

  static async getAssignments(filters = {}) {
    const query = {};

    if (filters.base) query.base = filters.base;
    if (filters.status) query.status = filters.status;
    if (filters.usageType) query.usageType = filters.usageType;
    if (filters.assignedTo) query.assignedTo = new RegExp(filters.assignedTo, 'i');

    const assignments = await Assignment.find(query)
      .populate('recordedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    return assignments;
  }

  static async returnAsset(assignmentId, returnData) {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      throw new AppError('Assignment not found', 404);
    }

    if (assignment.status === 'Returned') {
      throw new AppError('Asset already returned', 400);
    }

    if (assignment.usageType === 'Expenditure' || assignment.usageType === 'Consumption') {
      throw new AppError('Cannot return expended or consumed items', 400);
    }

    // Get the asset
    const asset = await Asset.findById(assignment.assetId);
    if (!asset) {
      throw new AppError('Associated asset not found — it may have been deleted', 404);
    }

    // Restore quantity if asset is being returned in good condition
    if (returnData.condition !== 'Damaged') {
      asset.quantity += assignment.quantity;
    }

    asset.lastModified = new Date();
    await asset.save();

    assignment.status = 'Returned';
    assignment.returnDate = new Date();
    assignment.notes = `${assignment.notes || ''} Return notes: ${returnData.notes || 'No notes'}`.trim();
    await assignment.save();

    return assignment;
  }

  static async recordExpenditure(assetId, quantity, base, purpose, userId) {
    const asset = await Asset.findById(assetId);
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    if (asset.base !== base) {
      throw new AppError('Asset is not in the specified base', 400);
    }

    if (asset.quantity < quantity) {
      throw new AppError(`Insufficient quantity. Available: ${asset.quantity}`, 400);
    }

    // Create expenditure record
    const expenditure = new Assignment({
      assetId,
      assetName: asset.assetName,
      base,
      assignedTo: 'System',
      quantity,
      usageType: 'Expenditure',
      purpose,
      recordedBy: userId,
      status: 'Expired',
      assignmentDate: new Date(),
    });

    await expenditure.save();

    // Reduce asset quantity
    asset.quantity -= quantity;
    asset.lastModified = new Date();
    await asset.save();

    return expenditure;
  }

  static async getAssignmentsByBase(base, filters = {}) {
    const query = { base, ...filters };
    const assignments = await Assignment.find(query)
      .populate('recordedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    return assignments;
  }

  static async getAssignmentStatistics(baseFilter = null) {
    const pipeline = [];

    if (baseFilter) {
      pipeline.push({ $match: { base: baseFilter } });
    }

    pipeline.push({
      $group: {
        _id: '$usageType',
        totalRecords: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
      },
    });

    const stats = await Assignment.aggregate(pipeline);
    return stats;
  }
}

module.exports = AssignmentService;
