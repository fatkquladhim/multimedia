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
      { email: { contains: filters.search, mode: 'insensitive' } },
      { nim: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        nim: true,
        name: true,
        email: true,
        phone: true,
        profileImage: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        spStatus: true,
        isActive: true,
        joinDate: true,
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
      nim: true,
      name: true,
      email: true,
      phone: true,
      profileImage: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      spStatus: true,
      isActive: true,
      joinDate: true,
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
          taskAssignments: true,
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
  const { nim, name, email, phone, password, roleId, divisionId, platformId, kamarId, joinDate } = userData;

  // Check if email exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Check if NIM exists
  const existingNim = await prisma.user.findUnique({
    where: { nim }
  });

  if (existingNim) {
    throw new Error('NIM already registered');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      nim,
      name,
      email,
      phone: phone || null,
      password: hashedPassword,
      roleId: parseInt(roleId),
      divisionId: parseInt(divisionId),
      platformId: platformId ? parseInt(platformId) : null,
      kamarId: kamarId ? parseInt(kamarId) : null,
      joinDate: joinDate ? new Date(joinDate) : new Date()
    },
    select: {
      id: true,
      nim: true,
      name: true,
      email: true,
      phone: true,
      profileImage: true,
      memberGrade: true,
      joinDate: true,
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
  const { nim, name, email, phone, profileImage, roleId, divisionId, platformId, kamarId, isActive } = userData;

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

  // Check NIM uniqueness if changing NIM
  if (nim && nim !== existingUser.nim) {
    const nimExists = await prisma.user.findUnique({
      where: { nim }
    });
    if (nimExists) {
      throw new Error('NIM already in use');
    }
  }

  const updateData = {};
  if (nim) updateData.nim = nim;
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone || null;
  if (profileImage !== undefined) updateData.profileImage = profileImage || null;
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
      nim: true,
      name: true,
      email: true,
      phone: true,
      profileImage: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      spStatus: true,
      isActive: true,
      joinDate: true,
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
const getUserPoints = async (id, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [pointLogs, total] = await Promise.all([
    prisma.pointLog.findMany({
      where: { userId: parseInt(id) },
      skip,
      take: limit,
      select: {
        id: true,
        amount: true,
        reason: true,
        type: true,
        source: true,
        referenceId: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.pointLog.count({ where: { userId: parseInt(id) } })
  ]);

  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      nim: true,
      name: true,
      memberGrade: true,
      totalTechnicalPoints: true
    }
  });

  return {
    user,
    totalPoints: user?.totalTechnicalPoints || 0,
    currentGrade: user?.memberGrade || 'E',
    pointLogs,
    total
  };
};

/**
 * Get user statistics
 */
const getUserStats = async () => {
  const [total, active, inactive, byRole, byGrade] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.user.groupBy({
      by: ['roleId'],
      _count: { id: true }
    }),
    prisma.user.groupBy({
      by: ['memberGrade'],
      _count: { id: true }
    })
  ]);

  const roles = await prisma.role.findMany();
  const roleStats = {};
  for (const role of roles) {
    const found = byRole.find(r => r.roleId === role.id);
    roleStats[role.roleName] = found?._count?.id || 0;
  }

  const gradeStats = {
    A: 0, B: 0, C: 0, D: 0, E: 0
  };
  for (const grade of byGrade) {
    gradeStats[grade.memberGrade] = grade._count.id;
  }

  return {
    total,
    active,
    inactive,
    byRole: roleStats,
    byGrade: gradeStats
  };
};

/**
 * Update user profile image
 */
const updateProfileImage = async (id, imageUrl) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  await prisma.user.update({
    where: { id: parseInt(id) },
    data: { profileImage: imageUrl }
  });

  return { url: imageUrl };
};

/**
 * Bulk delete users
 */
const bulkDeleteUsers = async (ids) => {
  const result = await prisma.user.updateMany({
    where: {
      id: { in: ids.map(id => parseInt(id)) }
    },
    data: { isActive: false }
  });

  return { success: result.count, failed: ids.length - result.count };
};

/**
 * Get leaderboard
 */
const getLeaderboard = async (filters = {}) => {
  const where = { isActive: true };
  
  if (filters.divisionId) where.divisionId = parseInt(filters.divisionId);
  if (filters.platformId) where.platformId = parseInt(filters.platformId);
  
  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      profileImage: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } },
      _count: { select: { tasks: { where: { status: 'completed' } } } }
    },
    orderBy: { totalTechnicalPoints: 'desc' },
    take: 50
  });
  
  return users.map((user, index) => ({
    userId: user.id,
    userName: user.name,
    profilePicture: user.profileImage,
    divisionName: user.division?.divisionName || null,
    platformName: user.platform?.platformName || null,
    grade: user.memberGrade,
    totalPoints: user.totalTechnicalPoints,
    completedTasks: user._count.tasks,
    rank: index + 1
  }));
};

/**
 * Update user status
 */
const updateUserStatus = async (id, isActive) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const updatedUser = await prisma.user.update({
    where: { id: parseInt(id) },
    data: { isActive },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      role: { select: { id: true, roleName: true } },
      division: { select: { id: true, divisionName: true } },
      platform: { select: { id: true, platformName: true } }
    }
  });

  return updatedUser;
};

/**
 * Adjust user points
 */
const adjustUserPoints = async (id, points, type, description) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const amount = type === 'add' ? parseInt(points) : -parseInt(points);

  // Create point log
  const pointLog = await prisma.pointLog.create({
    data: {
      userId: parseInt(id),
      amount,
      type,
      reason: description,
      source: 'manual_adjustment'
    }
  });

  // Update user's total points
  const updatedUser = await prisma.user.update({
    where: { id: parseInt(id) },
    data: {
      totalTechnicalPoints: {
        increment: amount
      }
    },
    select: {
      id: true,
      name: true,
      totalTechnicalPoints: true
    }
  });

  return {
    points: updatedUser.totalTechnicalPoints,
    log: pointLog
  };
};

/**
 * Get user grade history
 */
const getUserGradeHistory = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) }
  });

  if (!user) {
    throw new Error('User not found');
  }

  // For now, return empty array as grade history might not be tracked
  // This can be expanded if there's a grade history table
  return [];
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetPassword,
  getUserPoints,
  getUserStats,
  updateProfileImage,
  bulkDeleteUsers,
  getLeaderboard,
  updateUserStatus,
  adjustUserPoints,
  getUserGradeHistory
};
