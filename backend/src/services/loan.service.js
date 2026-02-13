const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const GRADE_PRIORITY = { A: 1, B: 2, C: 3, D: 4, E: 5 };

const getUserLoans = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  
  const [loans, total] = await Promise.all([
    prisma.assetLoan.findMany({
      where: { userId },
      skip,
      take: limit,
      include: {
        asset: { select: { id: true, assetName: true, minGradeRequired: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.assetLoan.count({ where: { userId } })
  ]);

  return { loans, total };
};

const getLoans = async (page = 1, limit = 20, filters = {}, user = null) => {
  const skip = (page - 1) * limit;
  const where = {};

  // Anggota can only see their own loans
  if (user && user.role?.roleName === 'Anggota') {
    where.userId = user.id;
  }

  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.assetId) where.assetId = parseInt(filters.assetId);
  if (filters.status) where.status = filters.status;

  const [loans, total] = await Promise.all([
    prisma.assetLoan.findMany({
      where,
      skip,
      take: limit,
      include: {
        asset: { select: { id: true, assetName: true, minGradeRequired: true } },
        user: { select: { id: true, name: true, memberGrade: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.assetLoan.count({ where })
  ]);

  return { loans, total };
};

const requestLoan = async (userId, data) => {
  const { assetId, loanDate, returnDate, note } = data;

  // Get user and asset
  const [user, asset] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.asset.findUnique({ where: { id: parseInt(assetId) } })
  ]);

  if (!user) throw new Error('User not found');
  if (!asset) throw new Error('Asset not found');

  // Check grade requirement
  if (GRADE_PRIORITY[user.memberGrade] > GRADE_PRIORITY[asset.minGradeRequired]) {
    throw new Error('Grade not sufficient to borrow this asset');
  }

  // Check availability
  if (asset.stockAvailable <= 0) {
    throw new Error('Asset not available');
  }

  return prisma.assetLoan.create({
    data: {
      userId,
      assetId: parseInt(assetId),
      loanDate: new Date(loanDate),
      returnDate: returnDate ? new Date(returnDate) : null,
      note,
      status: 'requested'
    }
  });
};

const approveLoan = async (loanId, approverId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) },
    include: { asset: true }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'requested') throw new Error('Loan is not in requested status');

  const result = await prisma.$transaction(async (tx) => {
    // Update loan
    const updatedLoan = await tx.assetLoan.update({
      where: { id: parseInt(loanId) },
      data: { status: 'borrowed', approvedBy: approverId }
    });

    // Decrease available stock
    await tx.asset.update({
      where: { id: loan.assetId },
      data: { stockAvailable: { decrement: 1 } }
    });

    return updatedLoan;
  });

  return result;
};

const rejectLoan = async (loanId, note) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'requested') throw new Error('Loan is not in requested status');

  return prisma.assetLoan.update({
    where: { id: parseInt(loanId) },
    data: { status: 'rejected', note }
  });
};

const returnAsset = async (loanId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'borrowed') throw new Error('Asset is not currently borrowed');

  const result = await prisma.$transaction(async (tx) => {
    const updatedLoan = await tx.assetLoan.update({
      where: { id: parseInt(loanId) },
      data: { status: 'returned', actualReturnDate: new Date() }
    });

    await tx.asset.update({
      where: { id: loan.assetId },
      data: { stockAvailable: { increment: 1 } }
    });

    return updatedLoan;
  });

  return result;
};

const securityApproval = async (loanId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');

  return prisma.assetLoan.update({
    where: { id: parseInt(loanId) },
    data: { securityApproval: true }
  });
};

module.exports = { getUserLoans, getLoans, requestLoan, approveLoan, rejectLoan, returnAsset, securityApproval };
