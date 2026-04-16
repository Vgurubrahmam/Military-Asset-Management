const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/errorHandler');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg).join(', ');
    return next(new AppError(errorMessages, 400));
  }
  next();
};

// Validation rules
const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .isIn(['Commander', 'Logistics'])
    .withMessage('Self-registration is only allowed for Commander and Logistics roles'),
  body('base').trim().notEmpty().withMessage('Base is required'),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const validateAsset = [
  body('assetName').trim().notEmpty().withMessage('Asset name is required'),
  body('assetCode')
    .trim()
    .notEmpty()
    .withMessage('Asset code is required'),
  body('type')
    .isIn(['Vehicle', 'Weapon', 'Ammunition', 'Equipment'])
    .withMessage('Invalid asset type'),
  body('quantity')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative number'),
  body('base').trim().notEmpty().withMessage('Base is required'),
  body('status')
    .isIn(['Available', 'InUse', 'Maintenance', 'Damaged'])
    .withMessage('Invalid status'),
];

const validateTransfer = [
  body('assetId').notEmpty().withMessage('Asset ID is required'),
  body('fromBase').trim().notEmpty().withMessage('Source base is required'),
  body('toBase').trim().notEmpty().withMessage('Destination base is required'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('reason')
    .isIn(['Redistribution', 'Maintenance', 'Resupply', 'Other'])
    .withMessage('Invalid transfer reason'),
];

const validateAssignment = [
  body('assetId').notEmpty().withMessage('Asset ID is required'),
  body('base').trim().notEmpty().withMessage('Base is required'),
  body('assignedTo').trim().notEmpty().withMessage('Assigned to is required'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('usageType')
    .isIn(['Assignment', 'Expenditure', 'Consumption'])
    .withMessage('Invalid usage type'),
  body('purpose').trim().notEmpty().withMessage('Purpose is required'),
];

module.exports = {
  validate,
  validateRegister,
  validateLogin,
  validateAsset,
  validateTransfer,
  validateAssignment,
};
