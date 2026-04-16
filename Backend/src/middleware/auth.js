const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const { AppError } = require('../utils/errorHandler');

// Middleware to protect routes - verify JWT token
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return next(new AppError('No token provided', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new AppError('Invalid or expired token', 401));
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return next(new AppError('User not found or inactive', 401));
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    next(new AppError('Authentication failed', 401));
  }
};

// RBAC Middleware - Check user roles
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('User not authenticated', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `User role (${req.user.role}) is not authorized to perform this action`,
          403
        )
      );
    }

    next();
  };
};

// Middleware to check if user belongs to same base (except Admin)
const baseBoundary = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('User not authenticated', 401));
  }

  // Admin can access all bases
  if (req.user.role === 'Admin') {
    return next();
  }

  // For other roles, check if they access their own base
  const requestBase = req.body.base || req.query.base || req.params.base;

  if (requestBase && requestBase !== req.user.base) {
    return next(
      new AppError(
        'You can only access assets from your own base',
        403
      )
    );
  }

  next();
};

module.exports = {
  authMiddleware,
  authorize,
  baseBoundary,
};
