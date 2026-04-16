const express = require('express');
const router = express.Router();
const TransferController = require('../controllers/transferController');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  validateTransfer,
  validate,
} = require('../middleware/validation');

// All transfer routes require authentication
router.use(authMiddleware);

// Initiate transfer (Admin, Logistics, and Commander)
router.post(
  '/',
  authorize('Admin', 'Logistics', 'Commander'),
  validateTransfer,
  validate,
  TransferController.initiateTransfer
);

// Get all transfers
router.get('/', TransferController.getTransfers);

// Get transfer history for specific asset
router.get('/history/:assetId', TransferController.getTransferHistory);

// Get single transfer
router.get('/:id', TransferController.getTransferById);

// Approve transfer (Admin only)
router.put(
  '/:id/approve',
  authorize('Admin'),
  TransferController.approveTransfer
);

// Cancel transfer (Admin and initiator)
router.put(
  '/:id/cancel',
  TransferController.cancelTransfer
);

module.exports = router;
