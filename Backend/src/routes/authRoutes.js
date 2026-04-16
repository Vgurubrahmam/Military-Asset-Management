const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validate,
} = require('../middleware/validation');

// Public routes
router.post('/register', validateRegister, validate, AuthController.register);
router.post('/login', validateLogin, validate, AuthController.login);

// Protected routes
router.get('/me', authMiddleware, AuthController.getMe);
router.get('/users', authMiddleware, authorize('Admin'), AuthController.getAllUsers);
router.put('/users/:id', authMiddleware, AuthController.updateUser);
router.put('/users/:id/deactivate', authMiddleware, authorize('Admin'), AuthController.deactivateUser);

module.exports = router;
