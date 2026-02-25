const authService = require('../services/auth.service');
const response = require('../utils/response');
const { parseId, isValidEmail, validatePassword } = require('../utils/validation');

// Cookie options for JWT
const COOKIE_OPTIONS = {
  httpOnly: true, // Cannot be accessed by JavaScript
  secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
  sameSite: 'lax', // Protect against CSRF
  maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  path: '/',
};

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  path: '/',
};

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

    if (!isValidEmail(email)) {
      return response.error(res, 'Invalid email format', 400);
    }

    const result = await authService.login(email, password);

    // Set HTTP-only cookies
    res.cookie('token', result.token, COOKIE_OPTIONS);
    res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);

    // Return user data without tokens (tokens are in cookies)
    return response.success(res, { user: result.user }, 'Login successful');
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

    if (!isValidEmail(email)) {
      return response.error(res, 'Invalid email format', 400);
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return response.error(res, passwordValidation.message, 400);
    }

    const user = await authService.register({
      name,
      email,
      password,
      roleId: parseId(roleId),
      divisionId: parseId(divisionId),
      platformId: platformId ? parseId(platformId) : undefined,
      kamarId: kamarId ? parseId(kamarId) : undefined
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

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return response.error(res, passwordValidation.message, 400);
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
    // Get refresh token from cookie or body
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return response.error(res, 'Refresh token is required', 400);
    }

    const newToken = await authService.refreshToken(refreshToken);

    // Set new token in cookie
    res.cookie('token', newToken, COOKIE_OPTIONS);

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
    // Clear cookies
    res.clearCookie('token', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });
    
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
