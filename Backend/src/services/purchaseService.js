const Purchase = require('../models/Purchase');
const Asset = require('../models/Asset');
const { AppError } = require('../utils/errorHandler');

class PurchaseService {
  static async createPurchase(purchaseData, userId) {
    const purchase = new Purchase({
      ...purchaseData,
      recordedBy: userId,
      totalCost: purchaseData.quantity * purchaseData.unitPrice,
    });

    await purchase.save();
    return purchase;
  }

  static async getPurchases(filters = {}) {
    const query = {};

    if (filters.base) query.base = filters.base;
    if (filters.status) query.status = filters.status;
    if (filters.assetType) query.assetType = filters.assetType;

    const purchases = await Purchase.find(query)
      .populate('recordedBy', 'name email')
      .populate('authorizedBy', 'name email')
      .sort({ createdAt: -1 });

    return purchases;
  }

  static async getPurchaseById(purchaseId) {
    const purchase = await Purchase.findById(purchaseId)
      .populate('recordedBy', 'name email')
      .populate('authorizedBy', 'name email');

    if (!purchase) {
      throw new AppError('Purchase not found', 404);
    }

    return purchase;
  }

  /**
   * Approve a purchase order (Admin only).
   * Marks it as Approved and records the authorising user.
   */
  static async approvePurchase(purchaseId, userId) {
    const purchase = await Purchase.findById(purchaseId);
    if (!purchase) {
      throw new AppError('Purchase not found', 404);
    }

    if (purchase.status !== 'Pending') {
      throw new AppError(`Cannot approve a purchase that is already '${purchase.status}'`, 400);
    }

    purchase.status = 'Approved';
    purchase.authorizedBy = userId;
    await purchase.save();

    return purchase;
  }

  /**
   * Mark a purchase as Received.
   * Creates or increments the matching Asset record at the destination base.
   */
  static async receivePurchase(purchaseId, userId) {
    const purchase = await Purchase.findById(purchaseId);
    if (!purchase) {
      throw new AppError('Purchase not found', 404);
    }

    if (purchase.status !== 'Approved') {
      throw new AppError('Purchase must be approved before it can be received', 400);
    }

    // Find or create asset at base
    let asset = await Asset.findOne({
      assetName: purchase.assetName,
      base: purchase.base,
    });

    if (asset) {
      asset.quantity += purchase.quantity;
      asset.lastModified = new Date();
      await asset.save();
    } else {
      // Generate a simple asset code from name + timestamp
      const codeSlug = purchase.assetName
        .replace(/\s+/g, '-')
        .toUpperCase()
        .slice(0, 8);
      const assetCode = `PO-${codeSlug}-${Date.now().toString().slice(-6)}`;

      asset = new Asset({
        assetName: purchase.assetName,
        assetCode,
        type: purchase.assetType,
        quantity: purchase.quantity,
        unitPrice: purchase.unitPrice,
        base: purchase.base,
        status: 'Available',
        createdBy: userId,
      });
      await asset.save();
    }

    purchase.status = 'Received';
    purchase.assetId = asset._id;
    await purchase.save();

    return purchase;
  }

  /**
   * Cancel a purchase — only while still Pending.
   */
  static async cancelPurchase(purchaseId, reason) {
    const purchase = await Purchase.findById(purchaseId);
    if (!purchase) {
      throw new AppError('Purchase not found', 404);
    }

    if (purchase.status === 'Received') {
      throw new AppError('Cannot cancel a purchase that has already been received', 400);
    }

    purchase.status = 'Cancelled';
    if (reason) {
      purchase.notes = `${purchase.notes || ''} Cancelled: ${reason}`.trim();
    }
    await purchase.save();

    return purchase;
  }

  static async getPurchaseStatistics(baseFilter = null) {
    const pipeline = [];

    if (baseFilter) {
      pipeline.push({ $match: { base: baseFilter } });
    }

    pipeline.push({
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        totalCost: { $sum: '$totalCost' },
      },
    });

    const stats = await Purchase.aggregate(pipeline);
    return stats;
  }
}

module.exports = PurchaseService;
