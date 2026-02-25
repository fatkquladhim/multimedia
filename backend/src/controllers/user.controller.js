const userService = require('../services/user.service');
const response = require('../utils/response');
const { parseId, parsePagination, isValidEmail, validatePassword } = require('../utils/validation');

/**
 * Get all users
 * GET /api/users
 */
const getUsers = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const filters = {
      roleId: req.query.roleId ? parseId(req.query.roleId) : undefined,
      divisionId: req.query.divisionId ? parseId(req.query.divisionId) : undefined,
      platformId: req.query.platformId ? parseId(req.query.platformId) : undefined,
      kamarId: req.query.kamarId ? parseId(req.query.kamarId) : undefined,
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
    const id = parseId(req.params.id);
    const user = await userService.getUserById(id);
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

    if (!isValidEmail(email)) {
      return response.error(res, 'Invalid email format', 400);
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return response.error(res, passwordValidation.message, 400);
    }

    const user = await userService.createUser({
      name,
      email,
      password,
      roleId: parseId(roleId),
      divisionId: parseId(divisionId),
      platformId: platformId ? parseId(platformId) : undefined,
      kamarId: kamarId ? parseId(kamarId) : undefined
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
    const id = parseId(req.params.id);
    const updateData = { ...req.body };
    
    // Parse ID fields if provided
    if (updateData.roleId) updateData.roleId = parseId(updateData.roleId);
    if (updateData.divisionId) updateData.divisionId = parseId(updateData.divisionId);
    if (updateData.platformId) updateData.platformId = parseId(updateData.platformId);
    if (updateData.kamarId) updateData.kamarId = parseId(updateData.kamarId);
    
    // Validate email if provided
    if (updateData.email && !isValidEmail(updateData.email)) {
      return response.error(res, 'Invalid email format', 400);
    }
    
    const user = await userService.updateUser(id, updateData);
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
    const id = parseId(req.params.id);
    await userService.deleteUser(id);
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

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return response.error(res, passwordValidation.message, 400);
    }

    const id = parseId(req.params.id);
    await userService.resetPassword(id, newPassword);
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
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const id = parseId(req.params.id);

    const { logs, total } = await userService.getUserPoints(id, page, limit);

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
    const id = parseId(req.params.id);
    const history = await userService.getUserGradeHistory(id);
    return response.success(res, history, 'Grade history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get leaderboard
 * GET /api/users/leaderboard
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const { divisionId, platformId, period } = req.query;
    const leaderboard = await userService.getLeaderboard({
      divisionId: divisionId ? parseId(divisionId) : undefined,
      platformId: platformId ? parseId(platformId) : undefined,
      period
    });
    return response.success(res, leaderboard, 'Leaderboard retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get user statistics
 * GET /api/users/stats
 */
const getUserStats = async (req, res, next) => {
  try {
    const stats = await userService.getUserStats();
    return response.success(res, stats, 'User statistics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update user status
 * PATCH /api/users/:id/status
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return response.error(res, 'isActive must be a boolean', 400);
    }
    
    const user = await userService.updateUserStatus(id, isActive);
    return response.success(res, user, `User ${isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (error) {
    next(error);
  }
};

/**
 * Adjust user points
 * POST /api/users/:id/points
 */
const adjustUserPoints = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { points, type, description } = req.body;
    
    if (!points || !type || !description) {
      return response.error(res, 'points, type, and description are required', 400);
    }
    
    if (type !== 'add' && type !== 'subtract') {
      return response.error(res, 'type must be either "add" or "subtract"', 400);
    }
    
    const result = await userService.adjustUserPoints(id, points, type, description);
    return response.success(res, result, 'Points adjusted successfully');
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
  getUserGradeHistory,
  getLeaderboard,
  getUserStats,
  updateUserStatus,
  adjustUserPoints
};
