const AssetService = require('../services/assetService');
const { AppError } = require('../utils/errorHandler');

class AssetController {
  static async createAsset(req, res, next) {
    try {
      // Non-admin users can only create assets for their own base
      if (req.user.role !== 'Admin' && req.body.base !== req.user.base) {
        return next(
          new AppError('You can only create assets for your own base', 403)
        );
      }

      const asset = await AssetService.createAsset(req.body, req.user._id);
      return res.status(201).json({
        success: true,
        message: 'Asset created successfully',
        data: asset,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssets(req, res, next) {
    try {
      const filters = {};

      // Non-admin users can only view assets from their base
      if (req.user.role !== 'Admin') {
        filters.base = req.user.base;
      } else if (req.query.base) {
        filters.base = req.query.base;
      }

      if (req.query.type) filters.type = req.query.type;
      if (req.query.status) filters.status = req.query.status;
      if (req.query.search) filters.assetCode = req.query.search;

      const assets = await AssetService.getAssets(filters);
      return res.status(200).json({
        success: true,
        count: assets.length,
        data: assets,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssetById(req, res, next) {
    try {
      const asset = await AssetService.getAssetById(req.params.id);

      // Non-admin users can only view assets from their own base
      if (req.user.role !== 'Admin' && asset.base !== req.user.base) {
        return next(
          new AppError('You do not have access to this asset', 403)
        );
      }

      return res.status(200).json({
        success: true,
        data: asset,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAsset(req, res, next) {
    try {
      const asset = await AssetService.getAssetById(req.params.id);

      // Non-admin users can only update assets from their own base
      if (req.user.role !== 'Admin' && asset.base !== req.user.base) {
        return next(
          new AppError('You do not have permission to update this asset', 403)
        );
      }

      const updatedAsset = await AssetService.updateAsset(
        req.params.id,
        req.body,
        req.user._id
      );

      return res.status(200).json({
        success: true,
        message: 'Asset updated successfully',
        data: updatedAsset,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAsset(req, res, next) {
    try {
      const asset = await AssetService.getAssetById(req.params.id);

      // Only Admin can delete assets
      if (req.user.role !== 'Admin') {
        return next(
          new AppError('Only Admin can delete assets', 403)
        );
      }

      const deletedAsset = await AssetService.deleteAsset(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'Asset deleted successfully',
        data: deletedAsset,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssetsByBase(req, res, next) {
    try {
      const base = req.params.base || req.user.base;

      // Non-admin users can only view assets from their own base
      if (req.user.role !== 'Admin' && base !== req.user.base) {
        return next(
          new AppError('You do not have access to this base', 403)
        );
      }

      const assets = await AssetService.getAssetsByBase(base);
      return res.status(200).json({
        success: true,
        count: assets.length,
        data: assets,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAssetStatistics(req, res, next) {
    try {
      let baseFilter = null;

      // Non-admin users can only view statistics for their base
      if (req.user.role !== 'Admin') {
        baseFilter = req.user.base;
      } else if (req.query.base) {
        baseFilter = req.query.base;
      }

      const stats = await AssetService.getAssetStatistics(baseFilter);
      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AssetController;
