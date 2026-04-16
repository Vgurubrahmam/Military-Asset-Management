const express = require('express');
const router = express.Router();
const PurchaseController = require('../controllers/purchaseController');
const { authMiddleware, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/errorHandler');

// Inline validation for purchases
const validatePurchase = [
  body('assetName').trim().notEmpty().withMessage('Asset name is required'),
  body('assetType')
    .isIn(['Vehicle', 'Weapon', 'Ammunition', 'Equipment'])
    .withMessage('Invalid asset type'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be a positive number'),
  body('vendor').trim().notEmpty().withMessage('Vendor is required'),
  body('base').trim().notEmpty().withMessage('Base is required'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const msg = errors.array().map((e) => e.msg).join(', ');
    return next(new AppError(msg, 400));
  }
  next();
};

// All purchase routes require authentication
router.use(authMiddleware);

// Create purchase order (Admin, Logistics, Commander)
router.post(
  '/',
  authorize('Admin', 'Logistics', 'Commander'),
  validatePurchase,
  validate,
  PurchaseController.createPurchase
);

// Get all purchases
router.get('/', PurchaseController.getPurchases);

// Purchase statistics
router.get('/statistics/summary', PurchaseController.getPurchaseStatistics);

// Get single purchase
router.get('/:id', PurchaseController.getPurchaseById);

// Approve purchase (Admin only)
router.put('/:id/approve', authorize('Admin'), PurchaseController.approvePurchase);

// Mark purchase as received (Admin, Logistics)
router.put(
  '/:id/receive',
  authorize('Admin', 'Logistics'),
  PurchaseController.receivePurchase
);

// Cancel purchase (Admin, Logistics, Commander)
router.put(
  '/:id/cancel',
  authorize('Admin', 'Logistics', 'Commander'),
  PurchaseController.cancelPurchase
);

module.exports = router;
