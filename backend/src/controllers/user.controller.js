const userService = require('../services/user.service');
const response = require('../utils/response');

/**
 * Get all users
 * GET /api/users
 */
const getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {
      roleId: req.query.roleId,
      divisionId: req.query.divisionId,
      platformId: req.query.platformId,
      kamarId: req.query.kamarId,
      memberGrade: req.query.memberGrade,
      isActive: req.query.isActive,
      search: req.query.search
    };

    const { users, total } = await userService.getUsers(page, limit, filters);

    return response.paginated(res, users, page, limit, total, 'Users retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return response.success(res, user, 'User retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Create new user
 * POST /api/users
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, roleId, divisionId, platformId, kamarId } = req.body;

    if (!name || !email || !password || !roleId || !divisionId) {
      return response.error(res, 'Name, email, password, roleId, and divisionId are required', 400);
    }

    const user = await userService.createUser({
      name,
      email,
      password,
      roleId,
      divisionId,
      platformId,
      kamarId
    });

    return response.success(res, user, 'User created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user
 * PUT /api/users/:id
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    return response.success(res, user, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (deactivate)
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    return response.success(res, null, 'User deactivated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Reset user password
 * POST /api/users/:id/reset-password
 */
const resetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return response.error(res, 'New password must be at least 6 characters', 400);
    }

    await userService.resetPassword(req.params.id, newPassword);
    return response.success(res, null, 'Password reset successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get user points
 * GET /api/users/:id/points
 */
const getUserPoints = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const { logs, total } = await userService.getUserPoints(req.params.id, page, limit);

    return response.paginated(res, logs, page, limit, total, 'Point history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get user grade history
 * GET /api/users/:id/grade-history
 */
const getUserGradeHistory = async (req, res, next) => {
  try {
    const history = await userService.getUserGradeHistory(req.params.id);
    return response.success(res, history, 'Grade history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetPassword,
  getUserPoints,
  getUserGradeHistory
};
