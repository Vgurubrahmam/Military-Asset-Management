const Asset = require('../models/Asset');
const { AppError } = require('../utils/errorHandler');

class AssetService {
  static async createAsset(assetData, userId) {
    // Check if asset code already exists AT THIS BASE (codes are unique per base)
    const existingAsset = await Asset.findOne({
      assetCode: assetData.assetCode,
      base: assetData.base,
    });
    if (existingAsset) {
      throw new AppError('Asset code already exists at this base', 400);
    }

    const asset = new Asset({
      ...assetData,
      createdBy: userId,
      lastModified: new Date(),
    });

    await asset.save();
    return asset;
  }

  static async getAssetById(assetId) {
    const asset = await Asset.findById(assetId).populate('createdBy', 'name email');
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }
    return asset;
  }

  static async getAssets(filters = {}) {
    const query = {};

    // Build dynamic query based on filters
    if (filters.base) query.base = filters.base;
    if (filters.type) query.type = filters.type;
    if (filters.status) query.status = filters.status;
    if (filters.assetCode) query.assetCode = new RegExp(filters.assetCode, 'i');

    const assets = await Asset.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return assets;
  }

  static async updateAsset(assetId, updateData, userId) {
    const { createdBy, ...safeData } = updateData;

    const asset = await Asset.findByIdAndUpdate(
      assetId,
      {
        ...safeData,
        lastModified: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    return asset;
  }

  static async deleteAsset(assetId) {
    const asset = await Asset.findByIdAndDelete(assetId);

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    return asset;
  }

  static async getAssetsByBase(base) {
    const assets = await Asset.find({ base })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return assets;
  }

  static async updateAssetQuantity(assetId, quantityChange) {
    const asset = await Asset.findById(assetId);
    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    const newQuantity = asset.quantity + quantityChange;
    if (newQuantity < 0) {
      throw new AppError('Insufficient asset quantity', 400);
    }

    asset.quantity = newQuantity;
    asset.lastModified = new Date();
    await asset.save();

    return asset;
  }

  static async getAssetStatistics(baseFilter = null) {
    const pipeline = [];

    if (baseFilter) {
      pipeline.push({ $match: { base: baseFilter } });
    }

    pipeline.push(
      {
        $group: {
          _id: '$type',
          totalAssets: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
        },
      },
      { $sort: { _id: 1 } }
    );

    const stats = await Asset.aggregate(pipeline);
    return stats;
  }
}

module.exports = AssetService;
