const authService = require('../services/auth.service');
const response = require('../utils/response');

/**
 * Login controller
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return response.error(res, 'Email and password are required', 400);
    }

    const result = await authService.login(email, password);

    return response.success(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * Register controller (Admin only)
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, roleId, divisionId, platformId, kamarId } = req.body;

    if (!name || !email || !password || !roleId || !divisionId) {
      return response.error(res, 'Name, email, password, roleId, and divisionId are required', 400);
    }

    const user = await authService.register({
      name,
      email,
      password,
      roleId,
      divisionId,
      platformId,
      kamarId
    });

    return response.success(res, user, 'User registered successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user controller
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return response.success(res, user, 'User retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Change password controller
 * POST /api/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return response.error(res, 'Old password and new password are required', 400);
    }

    if (newPassword.length < 6) {
      return response.error(res, 'New password must be at least 6 characters', 400);
    }

    await authService.changePassword(req.user.id, oldPassword, newPassword);

    return response.success(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh token controller
 * POST /api/auth/refresh
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return response.error(res, 'Refresh token is required', 400);
    }

    const newToken = await authService.refreshToken(refreshToken);

    return response.success(res, { token: newToken }, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Logout controller
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    // In a stateless JWT system, logout is handled client-side
    // by removing the token from storage
    return response.success(res, null, 'Logout successful');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  register,
  getCurrentUser,
  changePassword,
  refreshToken,
  logout
};
