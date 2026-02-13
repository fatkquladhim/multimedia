const response = require('../utils/response');

/**
 * Check if user has specific permission
 * @param {string} permission - Permission to check
 */
const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return response.error(res, 'Authentication required.', 401);
    }

    const userPermissions = req.user.permissions;

    if (userPermissions && userPermissions[permission] === true) {
      return next();
    }

    return response.error(res, 'Access denied. Insufficient permissions.', 403);
  };
};

/**
 * Check if user has one of the allowed roles
 * @param {...string} allowedRoles - Role names that are allowed
 */
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return response.error(res, 'Authentication required.', 401);
    }

    const userRole = req.user.role?.roleName;

    if (allowedRoles.includes(userRole)) {
      return next();
    }

    return response.error(res, 'Access denied. Role not authorized.', 403);
  };
};

/**
 * Check if user is Admin
 */
const isAdmin = (req, res, next) => {
  return checkRole('Admin')(req, res, next);
};

/**
 * Check if user owns the resource or is Admin
 * @param {string} userIdParam - Parameter name for user ID in route
 */
const isOwnerOrAdmin = (userIdParam = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return response.error(res, 'Authentication required.', 401);
    }

    const resourceUserId = parseInt(req.params[userIdParam]);
    const currentUserId = req.user.id;
    const isAdmin = req.user.role?.roleName === 'Admin';

    if (isAdmin || resourceUserId === currentUserId) {
      return next();
    }

    return response.error(res, 'Access denied. You can only access your own resources.', 403);
  };
};

/**
 * Division scoping middleware for Ketua 1 vs Ketua 2
 * Adds division filter to request for task queries
 */
const scopeByDivision = (req, res, next) => {
  if (!req.user) {
    return next();
  }

  const userRole = req.user.role?.roleName;

  if (userRole === 'Ketua 1') {
    // Ketua 1 can only see non-Cyber divisions
    req.divisionFilter = { isCyber: false };
  } else if (userRole === 'Ketua 2') {
    // Ketua 2 can only see Cyber division
    req.divisionFilter = { isCyber: true };
  }

  next();
};

/**
 * Check if user can access Cyber division resources
 */
const canAccessCyber = (req, res, next) => {
  const userRole = req.user.role?.roleName;
  const isAdmin = userRole === 'Admin';
  const isKetua2 = userRole === 'Ketua 2';

  if (isAdmin || isKetua2) {
    return next();
  }

  return response.error(res, 'Access denied. Only Ketua 2 and Admin can access Cyber resources.', 403);
};

/**
 * Check if user has required grade or higher
 * @param {string} minGrade - Minimum grade required (A, B, C, D, E)
 */
const checkGrade = (minGrade) => {
  const gradePriority = { A: 1, B: 2, C: 3, D: 4, E: 5 };
  
  return (req, res, next) => {
    if (!req.user) {
      return response.error(res, 'Authentication required.', 401);
    }

    const userGrade = req.user.memberGrade;
    const userPriority = gradePriority[userGrade] || 5;
    const requiredPriority = gradePriority[minGrade] || 5;

    if (userPriority <= requiredPriority) {
      return next();
    }

    return response.error(res, `Access denied. Minimum grade ${minGrade} required.`, 403);
  };
};

/**
 * Check if user is not under SP restriction
 * Blocks users with SP2 or SP3 from certain actions
 */
const checkSPStatus = (req, res, next) => {
  if (!req.user) {
    return response.error(res, 'Authentication required.', 401);
  }

  const spStatus = req.user.spStatus;

  if (spStatus >= 2) {
    return response.error(res, 'Access denied. You are currently under SP2 or SP3 restriction.', 403);
  }

  next();
};

module.exports = {
  checkPermission,
  checkRole,
  isAdmin,
  isOwnerOrAdmin,
  scopeByDivision,
  canAccessCyber,
  checkGrade,
  checkSPStatus
};
