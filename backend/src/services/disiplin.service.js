const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getReports = async (page = 1, limit = 20, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.violationType) where.violationType = filters.violationType;

  const [reports, total] = await Promise.all([
    prisma.disiplinReport.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { id: true, name: true, memberGrade: true, spStatus: true } },
        reporter: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.disiplinReport.count({ where })
  ]);

  return { reports, total };
};

const createReport = async (reporterId, data) => {
  const { userId, violationType, description } = data;

  return prisma.disiplinReport.create({
    data: {
      userId: parseInt(userId),
      reporterId,
      violationType,
      description,
      spIssued: 0
    }
  });
};

const issueSP = async (reportId, spLevel) => {
  const report = await prisma.disiplinReport.findUnique({
    where: { id: parseInt(reportId) },
    include: { user: true }
  });

  if (!report) throw new Error('Report not found');

  const result = await prisma.$transaction(async (tx) => {
    // Update report
    const updatedReport = await tx.disiplinReport.update({
      where: { id: parseInt(reportId) },
      data: { spIssued: spLevel }
    });

    // Update user SP status
    await tx.user.update({
      where: { id: report.userId },
      data: { spStatus: spLevel }
    });

    return updatedReport;
  });

  // Recalculate grade (SP affects grade)
  const { updateUserGrade } = require('./task.service');
  await updateUserGrade(report.userId);

  return result;
};

const getSPHistory = async (userId) => {
  return prisma.disiplinReport.findMany({
    where: { 
      userId: parseInt(userId),
      spIssued: { gt: 0 }
    },
    include: {
      reporter: { select: { id: true, name: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

const deleteReport = async (id) => {
  const report = await prisma.disiplinReport.findUnique({
    where: { id: parseInt(id) }
  });

  if (!report) {
    throw new Error('Report not found');
  }

  await prisma.disiplinReport.delete({
    where: { id: parseInt(id) }
  });

  return true;
};

module.exports = { getReports, createReport, issueSP, getSPHistory, deleteReport };
