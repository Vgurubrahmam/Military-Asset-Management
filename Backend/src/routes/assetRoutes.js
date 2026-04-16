const express = require('express');
const router = express.Router();
const AssetController = require('../controllers/assetController');
const { authMiddleware, authorize, baseBoundary } = require('../middleware/auth');
const {
  validateAsset,
  validate,
} = require('../middleware/validation');

// All asset routes require authentication
router.use(authMiddleware);

// Create asset (Admin and Commander)
router.post(
  '/',
  authorize('Admin', 'Commander'),
  validateAsset,
  validate,
  baseBoundary,
  AssetController.createAsset
);

// Get all assets
router.get('/', AssetController.getAssets);

// Get asset statistics
router.get('/statistics/summary', AssetController.getAssetStatistics);

// Get assets by base
router.get('/base/:base', AssetController.getAssetsByBase);

// Get single asset
router.get('/:id', AssetController.getAssetById);

// Update asset (Admin and Commander)
router.put(
  '/:id',
  authorize('Admin', 'Commander'),
  validateAsset,
  validate,
  AssetController.updateAsset
);

// Delete asset (Admin only)
router.delete('/:id', authorize('Admin'), AssetController.deleteAsset);

module.exports = router;
