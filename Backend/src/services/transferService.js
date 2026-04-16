const Transfer = require('../models/Transfer');
const Asset = require('../models/Asset');
const { AppError } = require('../utils/errorHandler');
const AssetService = require('./assetService');

class TransferService {
  static async initiateTransfer(transferData, userId) {
    // Verify asset exists and get its details
    const asset = await Asset.findById(transferData.assetId);
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    // Verify asset is in the source base
    if (asset.base !== transferData.fromBase) {
      throw new AppError(
        `Asset is not located in ${transferData.fromBase}`,
        400
      );
    }

    // Check if sufficient quantity is available
    if (asset.quantity < transferData.quantity) {
      throw new AppError(
        `Insufficient quantity. Available: ${asset.quantity}`,
        400
      );
    }

    // Prevent transfer to same base
    if (transferData.fromBase === transferData.toBase) {
      throw new AppError('Cannot transfer to the same base', 400);
    }

    const transfer = new Transfer({
      ...transferData,
      assetName: asset.assetName,
      initiatedBy: userId,
      status: 'Pending',
    });

    await transfer.save();
    return transfer;
  }

  static async getTransferById(transferId) {
    const transfer = await Transfer.findById(transferId)
      .populate('initiatedBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!transfer) {
      throw new AppError('Transfer not found', 404);
    }

    return transfer;
  }

  static async getTransfers(filters = {}) {
    const query = {};

    if (filters.base) {
      query.$or = [
        { fromBase: filters.base },
        { toBase: filters.base },
      ];
    }
    if (filters.status) query.status = filters.status;
    if (filters.fromBase) query.fromBase = filters.fromBase;
    if (filters.toBase) query.toBase = filters.toBase;

    const transfers = await Transfer.find(query)
      .populate('initiatedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    return transfers;
  }

  static async approveTransfer(transferId, userId) {
    const transfer = await Transfer.findById(transferId);
    if (!transfer) {
      throw new AppError('Transfer not found', 404);
    }

    if (transfer.status === 'Completed') {
      throw new AppError('Transfer already completed', 400);
    }

    if (transfer.status === 'Cancelled') {
      throw new AppError('Cannot approve a cancelled transfer', 400);
    }

    // Verify asset still exists and has sufficient quantity
    const asset = await Asset.findById(transfer.assetId);
    if (!asset) {
      throw new AppError('Source asset not found — it may have been deleted', 404);
    }
    if (asset.quantity < transfer.quantity) {
      throw new AppError(
        'Insufficient quantity for transfer. Asset stock may have changed.',
        400
      );
    }

    // Perform the transfer
    // Deduct from source base
    await AssetService.updateAssetQuantity(transfer.assetId, -transfer.quantity);

    // Add to destination base
    let destAsset = await Asset.findOne({
      assetCode: asset.assetCode,
      base: transfer.toBase,
    });

    if (!destAsset) {
      // Create new asset record in destination base
      destAsset = new Asset({
        assetName: asset.assetName,
        assetCode: asset.assetCode,
        type: asset.type,
        description: asset.description,
        quantity: transfer.quantity,
        base: transfer.toBase,
        status: asset.status,
        unitPrice: asset.unitPrice,
        createdBy: userId,
      });
      await destAsset.save();
    } else {
      destAsset.quantity += transfer.quantity;
      destAsset.lastModified = new Date();
      await destAsset.save();
    }

    // Update transfer status
    transfer.status = 'Completed';
    transfer.approvedBy = userId;
    transfer.approvalDate = new Date();
    await transfer.save();

    return transfer;
  }

  static async cancelTransfer(transferId, reason) {
    const transfer = await Transfer.findById(transferId);
    if (!transfer) {
      throw new AppError('Transfer not found', 404);
    }

    if (transfer.status === 'Completed') {
      throw new AppError('Cannot cancel a completed transfer', 400);
    }

    transfer.status = 'Cancelled';
    transfer.notes = `${transfer.notes || ''} Cancelled: ${reason}`.trim();
    await transfer.save();

    return transfer;
  }

  static async getTransferHistory(assetId) {
    const transfers = await Transfer.find({
      assetId,
      status: 'Completed',
    })
      .populate('initiatedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ approvalDate: -1 });

    return transfers;
  }
}

module.exports = TransferService;
