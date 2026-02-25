const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Generate JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role?.roleName,
      divisionId: user.divisionId,
      permissions: user.role?.permissions
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

/**
 * Hash password
 */
const hashPassword = async (password) => {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
};

/**
 * Compare password
 */
const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

/**
 * Transform user data for frontend compatibility
 */
const transformUserForFrontend = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roleId: user.roleId,
    roleName: user.role?.roleName || null,
    divisionId: user.divisionId,
    divisionName: user.division?.divisionName || user.division?.name || null,
    platformId: user.platformId,
    platformName: user.platform?.platformName || user.platform?.name || null,
    kamarId: user.kamarId,
    kamarName: user.kamar?.roomName || user.kamar?.name || null,
    memberGrade: user.memberGrade,
    totalTechnicalPoints: user.totalTechnicalPoints,
    spStatus: user.spStatus,
    isActive: user.isActive,
    permissions: user.role?.permissions || {},
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

/**
 * Login service
 */
const login = async (email, password) => {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      role: true,
      division: true,
      platform: true,
      kamar: true
    }
  });

  if (!user) {
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    throw new Error('User account is deactivated');
  }

  // Compare password
  const isPasswordValid = await comparePassword(password, user.password);
  
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Generate tokens
  const token = generateToken(user);
  const refreshToken = generateRefreshToken(user.id);

  // Transform user for frontend
  const transformedUser = transformUserForFrontend(user);

  return {
    user: transformedUser,
    token,
    refreshToken
  };
};

/**
 * Register service (Admin only)
 */
const register = async (userData) => {
  const { name, email, password, roleId, divisionId, platformId, kamarId } = userData;

  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      roleId,
      divisionId,
      platformId,
      kamarId
    },
    include: {
      role: true,
      division: true,
      platform: true,
      kamar: true
    }
  });

  // Transform user for frontend
  return transformUserForFrontend(user);
};

/**
 * Change password service
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Verify old password
  const isPasswordValid = await comparePassword(oldPassword, user.password);
  
  if (!isPasswordValid) {
    throw new Error('Current password is incorrect');
  }

  // Hash new password
  const hashedPassword = await hashPassword(newPassword);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  return true;
};

/**
 * Get current user service
 */
const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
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
      createdAt: true,
      updatedAt: true,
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
      },
      kamar: {
        select: {
          id: true,
          roomName: true
        }
      }
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Transform user for frontend compatibility
  return transformUserForFrontend(user);
};

/**
 * Refresh token service
 */
const refreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true }
    });

    if (!user || !user.isActive) {
      throw new Error('Invalid user');
    }

    return generateToken(user);
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

module.exports = {
  generateToken,
  generateRefreshToken,
  hashPassword,
  comparePassword,
  login,
  register,
  changePassword,
  getCurrentUser,
  refreshToken
};
