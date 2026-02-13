const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const response = require('../utils/response');

const prisma = new PrismaClient();

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return response.error(res, 'No token provided. Access denied.', 401);
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        roleId: true,
        divisionId: true,
        platformId: true,
        kamarId: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        spStatus: true,
        isActive: true,
        role: {
          select: {
            id: true,
            roleName: true,
            permissions: true
          }
        },
        division: {
          select: {
            id: true,
            divisionName: true,
            isCyber: true
          }
        },
        platform: {
          select: {
            id: true,
            platformName: true
          }
        }
      }
    });

    if (!user) {
      return response.error(res, 'User not found.', 401);
    }

    if (!user.isActive) {
      return response.error(res, 'User account is deactivated.', 401);
    }

    // Attach user to request
    req.user = {
      ...user,
      permissions: user.role.permissions
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return response.error(res, 'Invalid token.', 401);
    }
    if (error.name === 'TokenExpiredError') {
      return response.error(res, 'Token expired.', 401);
    }
    next(error);
  }
};

/**
 * Optional authentication middleware
 * Attaches user if token is present, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          roleId: true,
          divisionId: true,
          platformId: true,
          kamarId: true,
          memberGrade: true,
          totalTechnicalPoints: true,
          spStatus: true,
          isActive: true,
          role: {
            select: {
              id: true,
              roleName: true,
              permissions: true
            }
          }
        }
      });

      if (user && user.isActive) {
        req.user = {
          ...user,
          permissions: user.role.permissions
        };
      }
    }
    
    next();
  } catch (error) {
    // Continue without user if token is invalid
    next();
  }
};

module.exports = {
  authMiddleware,
  optionalAuth
};
