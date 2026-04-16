const PurchaseService = require('../services/purchaseService');
const { AppError } = require('../utils/errorHandler');

class PurchaseController {
  static async createPurchase(req, res, next) {
    try {
      const purchaseData = {
        ...req.body,
        // Non-admin users can only purchase for their own base
        base: req.user.role === 'Admin' ? req.body.base : req.user.base,
      };

      const purchase = await PurchaseService.createPurchase(purchaseData, req.user._id);

      res.status(201).json({
        success: true,
        message: 'Purchase order created successfully',
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPurchases(req, res, next) {
    try {
      const filters = { ...req.query };

      // Non-admin users only see their own base's purchases
      if (req.user.role !== 'Admin') {
        filters.base = req.user.base;
      }

      const purchases = await PurchaseService.getPurchases(filters);

      res.status(200).json({
        success: true,
        count: purchases.length,
        data: purchases,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPurchaseById(req, res, next) {
    try {
      const purchase = await PurchaseService.getPurchaseById(req.params.id);

      // Non-admin users can only view purchases from their base
      if (req.user.role !== 'Admin' && purchase.base !== req.user.base) {
        return next(new AppError('Not authorized to view this purchase', 403));
      }

      res.status(200).json({
        success: true,
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  static async approvePurchase(req, res, next) {
    try {
      const purchase = await PurchaseService.approvePurchase(req.params.id, req.user._id);

      res.status(200).json({
        success: true,
        message: 'Purchase approved successfully',
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  static async receivePurchase(req, res, next) {
    try {
      const purchase = await PurchaseService.receivePurchase(req.params.id, req.user._id);

      res.status(200).json({
        success: true,
        message: 'Purchase received — asset stock updated',
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  static async cancelPurchase(req, res, next) {
    try {
      const { reason } = req.body;
      const purchase = await PurchaseService.cancelPurchase(req.params.id, reason);

      res.status(200).json({
        success: true,
        message: 'Purchase cancelled',
        data: purchase,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPurchaseStatistics(req, res, next) {
    try {
      const baseFilter = req.user.role !== 'Admin' ? req.user.base : req.query.base || null;
      const stats = await PurchaseService.getPurchaseStatistics(baseFilter);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PurchaseController;
