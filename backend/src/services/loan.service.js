const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const GRADE_PRIORITY = { A: 1, B: 2, C: 3, D: 4, E: 5 };

/**
 * Get user's loans
 */
const getUserLoans = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  
  const [loans, total] = await Promise.all([
    prisma.assetLoan.findMany({
      where: { userId },
      skip,
      take: limit,
      select: {
        id: true,
        quantity: true,
        purpose: true,
        status: true,
        loanDate: true,
        returnDate: true,
        actualReturnDate: true,
        rejectionReason: true,
        createdAt: true,
        asset: { 
          select: { 
            id: true, 
            code: true,
            assetName: true, 
            category: true,
            minGradeRequired: true,
            image: true
          } 
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.assetLoan.count({ where: { userId } })
  ]);

  return { loans, total };
};

/**
 * Get all loans with filters
 */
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
  if (filters.borrowerId) where.userId = parseInt(filters.borrowerId);
  if (filters.approverId) where.approvedBy = parseInt(filters.approverId);

  // Date range filters
  if (filters.borrowDateFrom || filters.borrowDateTo) {
    where.loanDate = {};
    if (filters.borrowDateFrom) where.loanDate.gte = new Date(filters.borrowDateFrom);
    if (filters.borrowDateTo) where.loanDate.lte = new Date(filters.borrowDateTo);
  }

  const [loans, total] = await Promise.all([
    prisma.assetLoan.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        quantity: true,
        purpose: true,
        status: true,
        loanDate: true,
        returnDate: true,
        actualReturnDate: true,
        rejectionReason: true,
        securityApproval: true,
        createdAt: true,
        asset: { 
          select: { 
            id: true, 
            code: true,
            assetName: true, 
            category: true,
            minGradeRequired: true,
            image: true
          } 
        },
        user: { 
          select: { 
            id: true, 
            nim: true,
            name: true, 
            memberGrade: true,
            profileImage: true,
            phone: true
          } 
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.assetLoan.count({ where })
  ]);

  return { loans, total };
};

/**
 * Get loan by ID
 */
const getLoanById = async (id) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      quantity: true,
      purpose: true,
      status: true,
      loanDate: true,
      returnDate: true,
      actualReturnDate: true,
      rejectionReason: true,
      securityApproval: true,
      note: true,
      createdAt: true,
      updatedAt: true,
      asset: { 
        select: { 
          id: true, 
          code: true,
          assetName: true, 
          category: true,
          status: true,
          condition: true,
          minGradeRequired: true,
          image: true
        } 
      },
      user: { 
        select: { 
          id: true, 
          nim: true,
          name: true, 
          email: true,
          memberGrade: true,
          profileImage: true,
          phone: true,
          role: { select: { roleName: true } }
        } 
      }
    }
  });

  if (!loan) throw new Error('Loan not found');
  return loan;
};

/**
 * Request a new loan
 */
const requestLoan = async (userId, data) => {
  const { assetId, quantity, purpose, loanDate, returnDate, notes } = data;

  // Get user and asset
  const [user, asset] = await Promise.all([
    prisma.user.findUnique({ 
      where: { id: userId },
      select: { id: true, memberGrade: true, isActive: true }
    }),
    prisma.asset.findUnique({ 
      where: { id: parseInt(assetId) },
      select: { 
        id: true, 
        assetName: true,
        code: true,
        minGradeRequired: true, 
        stockAvailable: true,
        stockTotal: true,
        status: true,
        condition: true
      }
    })
  ]);

  if (!user) throw new Error('User not found');
  if (!user.isActive) throw new Error('User account is not active');
  if (!asset) throw new Error('Asset not found');

  // Check grade requirement
  if (GRADE_PRIORITY[user.memberGrade] > GRADE_PRIORITY[asset.minGradeRequired]) {
    throw new Error('Grade not sufficient to borrow this asset');
  }

  // Check availability
  const requestedQty = quantity || 1;
  if (asset.stockAvailable < requestedQty) {
    throw new Error(`Only ${asset.stockAvailable} items available`);
  }

  // Check asset status
  if (asset.status !== 'available') {
    throw new Error('Asset is not available for loan');
  }

  return prisma.assetLoan.create({
    data: {
      userId,
      assetId: parseInt(assetId),
      quantity: requestedQty,
      purpose,
      loanDate: new Date(loanDate),
      returnDate: returnDate ? new Date(returnDate) : null,
      note: notes,
      status: 'pending'
    },
    include: {
      asset: { select: { id: true, code: true, assetName: true } },
      user: { select: { id: true, nim: true, name: true } }
    }
  });
};

/**
 * Approve a loan request
 */
const approveLoan = async (loanId, approverId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) },
    include: { asset: true }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'pending') throw new Error('Loan is not in pending status');

  const result = await prisma.$transaction(async (tx) => {
    // Update loan
    const updatedLoan = await tx.assetLoan.update({
      where: { id: parseInt(loanId) },
      data: { 
        status: 'approved', 
        approvedBy: approverId 
      }
    });

    // Decrease available stock
    await tx.asset.update({
      where: { id: loan.assetId },
      data: { stockAvailable: { decrement: loan.quantity } }
    });

    return updatedLoan;
  });

  return result;
};

/**
 * Reject a loan request
 */
const rejectLoan = async (loanId, rejectionReason) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'pending') throw new Error('Loan is not in pending status');

  return prisma.assetLoan.update({
    where: { id: parseInt(loanId) },
    data: { 
      status: 'rejected', 
      rejectionReason 
    }
  });
};

/**
 * Mark loan as active (asset picked up)
 */
const activateLoan = async (loanId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'approved') throw new Error('Loan must be approved first');

  return prisma.assetLoan.update({
    where: { id: parseInt(loanId) },
    data: { status: 'active' }
  });
};

/**
 * Return asset (complete loan)
 */
const returnAsset = async (loanId, returnData = {}) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (!['approved', 'active'].includes(loan.status)) throw new Error('Asset is not currently borrowed');

  const result = await prisma.$transaction(async (tx) => {
    const updatedLoan = await tx.assetLoan.update({
      where: { id: parseInt(loanId) },
      data: { 
        status: 'returned', 
        actualReturnDate: returnData.actualReturnDate ? new Date(returnData.actualReturnDate) : new Date(),
        note: returnData.notes || loan.note
      }
    });

    await tx.asset.update({
      where: { id: loan.assetId },
      data: { stockAvailable: { increment: loan.quantity } }
    });

    return updatedLoan;
  });

  return result;
};

/**
 * Mark loan as overdue
 */
const markOverdue = async (loanId) => {
  const loan = await prisma.assetLoan.findUnique({
    where: { id: parseInt(loanId) }
  });

  if (!loan) throw new Error('Loan not found');
  if (loan.status !== 'active') throw new Error('Only active loans can be marked as overdue');

  return prisma.assetLoan.update({
    where: { id: parseInt(loanId) },
    data: { status: 'overdue' }
  });
};

/**
 * Security approval for loan
 */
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

/**
 * Get loan statistics
 */
const getLoanStats = async () => {
  const [total, pending, approved, active, returned, overdue, rejected, totalBorrowed] = await Promise.all([
    prisma.assetLoan.count(),
    prisma.assetLoan.count({ where: { status: 'pending' } }),
    prisma.assetLoan.count({ where: { status: 'approved' } }),
    prisma.assetLoan.count({ where: { status: 'active' } }),
    prisma.assetLoan.count({ where: { status: 'returned' } }),
    prisma.assetLoan.count({ where: { status: 'overdue' } }),
    prisma.assetLoan.count({ where: { status: 'rejected' } }),
    prisma.assetLoan.aggregate({
      _sum: { quantity: true }
    })
  ]);

  // Calculate average loan duration
  const returnedLoans = await prisma.assetLoan.findMany({
    where: {
      status: 'returned',
      actualReturnDate: { not: null }
    },
    select: {
      loanDate: true,
      actualReturnDate: true
    }
  });

  let totalDays = 0;
  for (const loan of returnedLoans) {
    if (loan.actualReturnDate) {
      const days = Math.ceil((loan.actualReturnDate - loan.loanDate) / (1000 * 60 * 60 * 24));
      totalDays += days;
    }
  }

  const averageLoanDuration = returnedLoans.length > 0 
    ? Math.round(totalDays / returnedLoans.length) 
    : 0;

  return {
    total,
    pending,
    approved,
    active,
    returned,
    overdue,
    rejected,
    totalBorrowed: totalBorrowed._sum.quantity || 0,
    averageLoanDuration
  };
};

/**
 * Get overdue loans
 */
const getOverdueLoans = async () => {
  const today = new Date();
  
  return prisma.assetLoan.findMany({
    where: {
      status: 'active',
      returnDate: { lt: today }
    },
    select: {
      id: true,
      quantity: true,
      loanDate: true,
      returnDate: true,
      asset: { select: { id: true, code: true, assetName: true } },
      user: { select: { id: true, nim: true, name: true } }
    },
    orderBy: { returnDate: 'asc' }
  });
};

module.exports = { 
  getUserLoans, 
  getLoans, 
  getLoanById,
  requestLoan, 
  approveLoan, 
  rejectLoan,
  activateLoan,
  returnAsset, 
  markOverdue,
  securityApproval,
  getLoanStats,
  getOverdueLoans
};
