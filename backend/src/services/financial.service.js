const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getFinancialLogs = async (page = 1, limit = 20, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (filters.category) where.category = filters.category;
  if (filters.type) where.type = filters.type;
  if (filters.startDate && filters.endDate) {
    where.createdAt = {
      gte: new Date(filters.startDate),
      lte: new Date(filters.endDate)
    };
  }

  const [logs, total] = await Promise.all([
    prisma.financialLog.findMany({
      where,
      skip,
      take: limit,
      include: {
        bendahara: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.financialLog.count({ where })
  ]);

  return { logs, total };
};

const createFinancialLog = async (bendaharaId, data) => {
  const { category, type, amount, description, evidenceUrl } = data;

  return prisma.financialLog.create({
    data: {
      category,
      type,
      amount: parseFloat(amount),
      description,
      evidenceUrl,
      bendaharaId
    }
  });
};

const getFinancialSummary = async (startDate, endDate) => {
  const where = {};
  if (startDate && endDate) {
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    };
  }

  const [income, expense] = await Promise.all([
    prisma.financialLog.aggregate({
      where: { ...where, type: 'income' },
      _sum: { amount: true }
    }),
    prisma.financialLog.aggregate({
      where: { ...where, type: 'expense' },
      _sum: { amount: true }
    })
  ]);

  return {
    totalIncome: income._sum.amount || 0,
    totalExpense: expense._sum.amount || 0,
    balance: (income._sum.amount || 0) - (expense._sum.amount || 0)
  };
};

const getCategoryBreakdown = async (startDate, endDate) => {
  const where = {};
  if (startDate && endDate) {
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    };
  }

  return prisma.financialLog.groupBy({
    by: ['category', 'type'],
    _sum: { amount: true },
    where
  });
};

module.exports = { getFinancialLogs, createFinancialLog, getFinancialSummary, getCategoryBreakdown };
