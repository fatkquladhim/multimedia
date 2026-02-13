const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getMonitoringRecords = async (page = 1, limit = 20, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.checkerId) where.checkerId = parseInt(filters.checkerId);
  if (filters.startDate && filters.endDate) {
    where.createdAt = {
      gte: new Date(filters.startDate),
      lte: new Date(filters.endDate)
    };
  }

  const [records, total] = await Promise.all([
    prisma.dailyMonitoring.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { id: true, name: true, kamar: { select: { roomName: true } } } },
        checker: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.dailyMonitoring.count({ where })
  ]);

  return { records, total };
};

const submitMonitoring = async (checkerId, data) => {
  const { userId, ngajiStatus, hafalanProgress, behaviorScore, note } = data;

  // Check if already submitted today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const existing = await prisma.dailyMonitoring.findFirst({
    where: { userId: parseInt(userId), createdAt: { gte: today } }
  });

  if (existing) {
    // Update existing
    return prisma.dailyMonitoring.update({
      where: { id: existing.id },
      data: {
        ngajiStatus: ngajiStatus ?? existing.ngajiStatus,
        hafalanProgress: hafalanProgress ?? existing.hafalanProgress,
        behaviorScore: behaviorScore ?? existing.behaviorScore,
        note: note ?? existing.note
      }
    });
  }

  return prisma.dailyMonitoring.create({
    data: {
      userId: parseInt(userId),
      checkerId,
      ngajiStatus: ngajiStatus || false,
      hafalanProgress,
      behaviorScore: behaviorScore || 5,
      note
    }
  });
};

const getMonitoringByRoom = async (roomId, date = null) => {
  const where = { user: { kamarId: parseInt(roomId) } };
  
  if (date) {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);
    where.createdAt = { gte: targetDate, lt: nextDate };
  }

  return prisma.dailyMonitoring.findMany({
    where,
    include: {
      user: { select: { id: true, name: true } },
      checker: { select: { id: true, name: true } }
    }
  });
};

module.exports = { getMonitoringRecords, submitMonitoring, getMonitoringByRoom };
