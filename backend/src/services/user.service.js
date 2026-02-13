const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

/**
 * Get all users with pagination and filters
 */
const getUsers = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;
  
  const where = {};
  
  if (filters.roleId) where.roleId = parseInt(filters.roleId);
  if (filters.divisionId) where.divisionId = parseInt(filters.divisionId);
  if (filters.platformId) where.platformId = parseInt(filters.platformId);
  if (filters.kamarId) where.kamarId = parseInt(filters.kamarId);
  if (filters.memberGrade) where.memberGrade = filters.memberGrade;
  if (filters.isActive !== undefined) where.isActive = filters.isActive === 'true';
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        spStatus: true,
        isActive: true,
        createdAt: true,
        role: {
          select: { id: true, roleName: true }
        },
        division: {
          select: { id: true, divisionName: true }
        },
        platform: {
          select: { id: true, platformName: true }
        },
        kamar: {
          select: { id: true, roomName: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.user.count({ where })
  ]);

  return { users, total };
};

/**
 * Get user by ID
 */
const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      name: true,
      email: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      spStatus: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      role: {
        select: { id: true, roleName: true, permissions: true }
      },
      division: {
        select: { id: true, divisionName: true, isCyber: true }
      },
      platform: {
        select: { id: true, platformName: true }
      },
      kamar: {
        select: { id: true, roomName: true }
      },
      _count: {
        select: {
          tasks: true,
          pointLogs: true,
          assetLoans: true,
          nightPermits: true
        }
      }
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Create new user
 */
const createUser = async (userData) => {
  const { name, email, password, roleId, divisionId, platformId, kamarId } = userData;

  // Check if email exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      roleId: parseInt(roleId),
      divisionId: parseInt(divisionId),
      platformId: platformId ? parseInt(platformId) : null,
      kamarId: kamarId ? parseInt(kamarId) : null
    },
    select: {
      id: true,
      name: true,
      email: true,
      memberGrade: true,
      role: { select: { id: true, roleName: true } },
      division: { select: { id: true, divisionName: true } },
      platform: { select: { id: true, platformName: true } },
      kamar: { select: { id: true, roomName: true } }
    }
  });

  return user;
};

/**
 * Update user
 */
const updateUser = async (id, userData) => {
  const { name, email, roleId, divisionId, platformId, kamarId, isActive } = userData;

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!existingUser) {
    throw new Error('User not found');
  }

  // Check email uniqueness if changing email
  if (email && email !== existingUser.email) {
    const emailExists = await prisma.user.findUnique({
      where: { email }
    });
    if (emailExists) {
      throw new Error('Email already in use');
    }
  }

  const updateData = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (roleId) updateData.roleId = parseInt(roleId);
  if (divisionId) updateData.divisionId = parseInt(divisionId);
  if (platformId !== undefined) updateData.platformId = platformId ? parseInt(platformId) : null;
  if (kamarId !== undefined) updateData.kamarId = kamarId ? parseInt(kamarId) : null;
  if (isActive !== undefined) updateData.isActive = isActive;

  const user = await prisma.user.update({
    where: { id: parseInt(id) },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      spStatus: true,
      isActive: true,
      role: { select: { id: true, roleName: true } },
      division: { select: { id: true, divisionName: true } },
      platform: { select: { id: true, platformName: true } },
      kamar: { select: { id: true, roomName: true } }
    }
  });

  return user;
};

/**
 * Delete user (soft delete - deactivate)
 */
const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  await prisma.user.update({
    where: { id: parseInt(id) },
    data: { isActive: false }
  });

  return true;
};

/**
 * Reset user password
 */
const resetPassword = async (id, newPassword) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: parseInt(id) },
    data: { password: hashedPassword }
  });

  return true;
};

/**
 * Get user point history
 */
const getUserPoints = async (id, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    prisma.pointLog.findMany({
      where: { userId: parseInt(id) },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.pointLog.count({ where: { userId: parseInt(id) } })
  ]);

  return { logs, total };
};

/**
 * Get user grade history
 */
const getUserGradeHistory = async (id) => {
  // Get point logs that affected grade
  const pointLogs = await prisma.pointLog.findMany({
    where: { userId: parseInt(id) },
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  // Get SP history
  const spHistory = await prisma.disiplinReport.findMany({
    where: { 
      userId: parseInt(id),
      spIssued: { gt: 0 }
    },
    orderBy: { createdAt: 'desc' }
  });

  return {
    pointLogs,
    spHistory
  };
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
