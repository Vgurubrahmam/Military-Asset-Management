const TransferService = require('../services/transferService');
const { AppError } = require('../utils/errorHandler');

class TransferController {
  static async initiateTransfer(req, res, next) {
    try {
      // Only Admin and Logistics can initiate transfers
      if (!['Admin', 'Logistics'].includes(req.user.role)) {
        return next(
          new AppError('Only Admin and Logistics can initiate transfers', 403)
        );
      }

      // Non-admin users can only initiate transfers from their base
      if (req.user.role !== 'Admin' && req.body.fromBase !== req.user.base) {
        return next(
          new AppError('You can only initiate transfers from your own base', 403)
        );
      }

      const transfer = await TransferService.initiateTransfer(
        req.body,
        req.user._id
      );

      return res.status(201).json({
        success: true,
        message: 'Transfer initiated successfully',
        data: transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransfers(req, res, next) {
    try {
      const filters = {};

      // Non-admin users can only view transfers related to their base
      if (req.user.role !== 'Admin') {
        filters.base = req.user.base;
      } else {
        if (req.query.base) filters.base = req.query.base;
      }

      if (req.query.status) filters.status = req.query.status;
      if (req.query.fromBase) filters.fromBase = req.query.fromBase;
      if (req.query.toBase) filters.toBase = req.query.toBase;

      const transfers = await TransferService.getTransfers(filters);
      return res.status(200).json({
        success: true,
        count: transfers.length,
        data: transfers,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransferById(req, res, next) {
    try {
      const transfer = await TransferService.getTransferById(req.params.id);

      // Non-admin users can only view transfers related to their base
      if (
        req.user.role !== 'Admin' &&
        transfer.fromBase !== req.user.base &&
        transfer.toBase !== req.user.base
      ) {
        return next(
          new AppError('You do not have access to this transfer', 403)
        );
      }

      return res.status(200).json({
        success: true,
        data: transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  static async approveTransfer(req, res, next) {
    try {
      // Only Admin can approve transfers
      if (req.user.role !== 'Admin') {
        return next(
          new AppError('Only Admin can approve transfers', 403)
        );
      }

      const transfer = await TransferService.approveTransfer(
        req.params.id,
        req.user._id
      );

      return res.status(200).json({
        success: true,
        message: 'Transfer approved and completed successfully',
        data: transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  static async cancelTransfer(req, res, next) {
    try {
      // Only Admin and the initiator can cancel transfers
      const transfer = await TransferService.getTransferById(req.params.id);

      if (
        req.user.role !== 'Admin' &&
        transfer.initiatedBy._id.toString() !== req.user._id.toString()
      ) {
        return next(
          new AppError('You do not have permission to cancel this transfer', 403)
        );
      }

      const cancelledTransfer = await TransferService.cancelTransfer(
        req.params.id,
        req.body.reason || 'No reason provided'
      );

      return res.status(200).json({
        success: true,
        message: 'Transfer cancelled successfully',
        data: cancelledTransfer,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransferHistory(req, res, next) {
    try {
      const history = await TransferService.getTransferHistory(req.params.assetId);
      return res.status(200).json({
        success: true,
        count: history.length,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransferController;
