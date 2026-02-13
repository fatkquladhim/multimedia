const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission, isAdmin, isOwnerOrAdmin } = require('../middlewares/rbac.middleware');

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination
 * @access  Private (Admin, SDM)
 */
router.get('/', 
  authMiddleware, 
  checkPermission('can_manage_users'), 
  userController.getUsers
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin, SDM, Self)
 */
router.get('/:id', 
  authMiddleware, 
  isOwnerOrAdmin('id'), 
  userController.getUserById
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin)
 */
router.post('/', 
  authMiddleware, 
  isAdmin, 
  userController.createUser
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Admin, SDM)
 */
router.put('/:id', 
  authMiddleware, 
  checkPermission('can_manage_users'), 
  userController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Deactivate user
 * @access  Private (Admin)
 */
router.delete('/:id', 
  authMiddleware, 
  isAdmin, 
  userController.deleteUser
);

/**
 * @route   POST /api/users/:id/reset-password
 * @desc    Reset user password
 * @access  Private (Admin)
 */
router.post('/:id/reset-password', 
  authMiddleware, 
  isAdmin, 
  userController.resetPassword
);

/**
 * @route   GET /api/users/:id/points
 * @desc    Get user point history
 * @access  Private (Admin, SDM, Self)
 */
router.get('/:id/points', 
  authMiddleware, 
  isOwnerOrAdmin('id'), 
  userController.getUserPoints
);

/**
 * @route   GET /api/users/:id/grade-history
 * @desc    Get user grade history
 * @access  Private (Admin, SDM, Self)
 */
router.get('/:id/grade-history', 
  authMiddleware, 
  isOwnerOrAdmin('id'), 
  userController.getUserGradeHistory
);

module.exports = router;
