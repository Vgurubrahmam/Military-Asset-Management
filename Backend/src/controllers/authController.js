const AuthService = require('../services/authService');
const { AppError } = require('../utils/errorHandler');

class AuthController {
  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.body);
      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req, res, next) {
    try {
      const user = await AuthService.getUserById(req.user._id);
      return res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req, res, next) {
    try {
      const filters = {};
      if (req.query.role) filters.role = req.query.role;
      if (req.query.base) filters.base = req.query.base;

      const users = await AuthService.getAllUsers(filters);
      return res.status(200).json({
        success: true,
        count: users.length,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req, res, next) {
    try {
      // Users can only update their own profile unless they're Admin
      if (
        req.user._id.toString() !== req.params.id &&
        req.user.role !== 'Admin'
      ) {
        return next(
          new AppError('You can only update your own profile', 403)
        );
      }

      const user = await AuthService.updateUser(req.params.id, req.body);
      return res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deactivateUser(req, res, next) {
    try {
      if (req.user.role !== 'Admin') {
        return next(
          new AppError('Only Admin can deactivate users', 403)
        );
      }

      const user = await AuthService.deactivateUser(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'User deactivated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
