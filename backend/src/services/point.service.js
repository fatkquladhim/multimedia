const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getUserPoints = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      spStatus: true
    }
  });

  if (!user) throw new Error('User not found');

  const recentLogs = await prisma.pointLog.findMany({
    where: { userId },
    take: 10,
    orderBy: { createdAt: 'desc' }
  });

  return { ...user, recentLogs };
};

const getPointLogs = async (page = 1, limit = 20, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};
  
  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.amount && filters.amount === 'positive') where.amount = { gt: 0 };
  if (filters.amount && filters.amount === 'negative') where.amount = { lt: 0 };

  const [logs, total] = await Promise.all([
    prisma.pointLog.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { id: true, name: true, memberGrade: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.pointLog.count({ where })
  ]);

  return { logs, total };
};

const adjustPoints = async (userId, amount, reason, adjusterId) => {
  const result = await prisma.$transaction(async (tx) => {
    const log = await tx.pointLog.create({
      data: { userId: parseInt(userId), amount, reason }
    });

    await tx.user.update({
      where: { id: parseInt(userId) },
      data: { totalTechnicalPoints: { increment: amount } }
    });

    return log;
  });

  // Recalculate grade
  const { updateUserGrade } = require('./task.service');
  await updateUserGrade(parseInt(userId));

  return result;
};

const getLeaderboard = async (limit = 10) => {
  return prisma.user.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      memberGrade: true,
      totalTechnicalPoints: true,
      division: { select: { divisionName: true } }
    },
    orderBy: { totalTechnicalPoints: 'desc' },
    take: limit
  });
};

module.exports = { getUserPoints, getPointLogs, adjustPoints, getLeaderboard };
