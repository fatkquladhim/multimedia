const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Admin Dashboard - Overview of all modules
const getAdminDashboard = async () => {
  const [
    totalUsers,
    totalTasks,
    pendingTasks,
    totalAssets,
    totalIncome,
    totalExpense,
    activePermits,
    gradeDistribution
  ] = await Promise.all([
    prisma.user.count({ where: { isActive: true } }),
    prisma.task.count(),
    prisma.task.count({ where: { status: 'pending' } }),
    prisma.asset.count(),
    prisma.financialLog.aggregate({
      where: { type: 'income' },
      _sum: { amount: true }
    }),
    prisma.financialLog.aggregate({
      where: { type: 'expense' },
      _sum: { amount: true }
    }),
    prisma.nightPermit.count({
      where: { status: 'approved', actualReturn: null }
    }),
    prisma.user.groupBy({
      by: ['memberGrade'],
      where: { isActive: true },
      _count: { id: true }
    })
  ]);

  return {
    totalUsers,
    totalTasks,
    pendingTasks,
    totalAssets,
    financial: {
      income: totalIncome._sum.amount || 0,
      expense: totalExpense._sum.amount || 0,
      balance: (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0)
    },
    activePermits,
    gradeDistribution: gradeDistribution.map(g => ({
      grade: g.memberGrade,
      count: g._count.id
    }))
  };
};

// Ketua Dashboard - Division-specific task overview
const getKetuaDashboard = async (user) => {
  const isKetua1 = user.role.roleName === 'Ketua 1';
  const isKetua2 = user.role.roleName === 'Ketua 2';

  // Get division filter
  let divisionFilter = {};
  if (isKetua2) {
    const cyberDivision = await prisma.division.findFirst({
      where: { isCyber: true }
    });
    divisionFilter = { divisionId: cyberDivision?.id };
  } else if (isKetua1) {
    const cyberDivision = await prisma.division.findFirst({
      where: { isCyber: true }
    });
    divisionFilter = { NOT: { divisionId: cyberDivision?.id } };
  }

  const [tasks, pendingApprovals, topPerformers] = await Promise.all([
    prisma.task.count({ where: divisionFilter }),
    prisma.task.count({
      where: { ...divisionFilter, status: 'pending' }
    }),
    prisma.user.findMany({
      where: { isActive: true, ...divisionFilter },
      select: { id: true, name: true, memberGrade: true, totalTechnicalPoints: true },
      orderBy: { totalTechnicalPoints: 'desc' },
      take: 5
    })
  ]);

  return {
    totalTasks: tasks,
    pendingApprovals,
    topPerformers
  };
};

// SDM Dashboard - Member management overview
const getSDMDashboard = async () => {
  const [
    gradeStats,
    spStats,
    recentViolations,
    memberProgress
  ] = await Promise.all([
    prisma.user.groupBy({
      by: ['memberGrade'],
      where: { isActive: true },
      _count: { id: true }
    }),
    prisma.user.groupBy({
      by: ['spStatus'],
      where: { isActive: true },
      _count: { id: true }
    }),
    prisma.disiplinReport.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true } },
        reporter: { select: { name: true } }
      }
    }),
    prisma.user.findMany({
      where: { isActive: true },
      select: {
        name: true,
        memberGrade: true,
        totalTechnicalPoints: true,
        spStatus: true
      },
      orderBy: { totalTechnicalPoints: 'desc' },
      take: 10
    })
  ]);

  return {
    gradeStats: gradeStats.map(g => ({ grade: g.memberGrade, count: g._count.id })),
    spStats: spStats.map(s => ({ spLevel: s.spStatus, count: s._count.id })),
    recentViolations,
    memberProgress
  };
};

// Bendahara Dashboard - Financial overview
const getBendaharaDashboard = async () => {
  const currentMonth = new Date();
  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);

  const [
    totalIncome,
    totalExpense,
    monthlyIncome,
    monthlyExpense,
    recentTransactions,
    iuranStats
  ] = await Promise.all([
    prisma.financialLog.aggregate({
      where: { type: 'income' },
      _sum: { amount: true }
    }),
    prisma.financialLog.aggregate({
      where: { type: 'expense' },
      _sum: { amount: true }
    }),
    prisma.financialLog.aggregate({
      where: { type: 'income', createdAt: { gte: startOfMonth } },
      _sum: { amount: true }
    }),
    prisma.financialLog.aggregate({
      where: { type: 'expense', createdAt: { gte: startOfMonth } },
      _sum: { amount: true }
    }),
    prisma.financialLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { bendahara: { select: { name: true } } }
    }),
    prisma.financialLog.aggregate({
      where: { category: 'iuran', type: 'income' },
      _sum: { amount: true }
    })
  ]);

  return {
    total: {
      income: totalIncome._sum.amount || 0,
      expense: totalExpense._sum.amount || 0,
      balance: (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0)
    },
    monthly: {
      income: monthlyIncome._sum.amount || 0,
      expense: monthlyExpense._sum.amount || 0
    },
    iuranTotal: iuranStats._sum.amount || 0,
    recentTransactions
  };
};

// Bagian Alat Dashboard - Asset overview
const getAlatDashboard = async () => {
  const [
    totalAssets,
    availableAssets,
    activeLoans,
    pendingLoans,
    rentalAssets,
    lowStockAssets
  ] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.count({ where: { stockAvailable: { gt: 0 } } }),
    prisma.assetLoan.count({ where: { status: 'borrowed' } }),
    prisma.assetLoan.count({ where: { status: 'requested' } }),
    prisma.asset.count({ where: { isForRental: true } }),
    prisma.asset.findMany({
      where: { stockAvailable: { lte: 2 } },
      select: { id: true, assetName: true, stockAvailable: true }
    })
  ]);

  return {
    totalAssets,
    availableAssets,
    activeLoans,
    pendingLoans,
    rentalAssets,
    lowStockAssets
  };
};

// Bagian Keamanan Dashboard - Security overview
const getKeamananDashboard = async () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    activePermits,
    pendingPermits,
    lateReturns,
    todayPermits
  ] = await Promise.all([
    prisma.nightPermit.count({
      where: { status: 'approved', actualReturn: null, endTime: { gte: now } }
    }),
    prisma.nightPermit.count({ where: { status: 'pending' } }),
    prisma.nightPermit.count({
      where: { actualReturn: { not: null } },
      include: {
        where: {
          AND: [
            { actualReturn: { not: null } }
          ]
        }
      }
    }),
    prisma.nightPermit.findMany({
      where: { createdAt: { gte: today } },
      include: { user: { select: { name: true, memberGrade: true } } }
    })
  ]);

  // Check late returns manually
  const latePermits = await prisma.nightPermit.findMany({
    where: { actualReturn: { not: null } }
  });
  const lateCount = latePermits.filter(p => p.actualReturn > p.endTime).length;

  return {
    activePermits,
    pendingPermits,
    lateReturns: lateCount,
    todayPermits
  };
};

// Kepala Kamar Dashboard - Room monitoring
const getKepalaKamarDashboard = async (user) => {
  const room = await prisma.room.findFirst({
    where: { kepalaKamarId: user.id }
  });

  if (!room) return { error: 'No room assigned' };

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const [
    roomMembers,
    todayMonitoring,
    pendingMonitoring
  ] = await Promise.all([
    prisma.user.count({
      where: { kamarId: room.id, isActive: true }
    }),
    prisma.dailyMonitoring.count({
      where: { createdAt: { gte: todayStart } }
    }),
    prisma.user.count({
      where: { kamarId: room.id, isActive: true }
    }) - todayMonitoring
  ]);

  return {
    room: room.roomName,
    totalMembers: roomMembers,
    monitoredToday: todayMonitoring,
    pendingMonitoring
  };
};

// Anggota Dashboard - Personal overview
const getAnggotaDashboard = async (user) => {
  const [
    myTasks,
    myPoints,
    myLoans,
    myPermits,
    recentPointLogs
  ] = await Promise.all([
    prisma.task.count({ where: { userId: user.id } }),
    prisma.pointLog.aggregate({
      where: { userId: user.id },
      _sum: { amount: true }
    }),
    prisma.assetLoan.count({
      where: { userId: user.id, status: { in: ['borrowed', 'requested'] } }
    }),
    prisma.nightPermit.count({
      where: { userId: user.id, status: 'approved', actualReturn: null }
    }),
    prisma.pointLog.findMany({
      where: { userId: user.id },
      take: 5,
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return {
    profile: {
      name: user.name,
      grade: user.memberGrade,
      spStatus: user.spStatus,
      totalPoints: user.totalTechnicalPoints
    },
    stats: {
      totalTasks: myTasks,
      activeLoans: myLoans,
      activePermits: myPermits
    },
    recentPoints: recentPointLogs
  };
};

// Main dashboard router
const getDashboard = async (user) => {
  const roleName = user.role?.roleName;

  switch (roleName) {
    case 'Admin':
      return getAdminDashboard();
    case 'Ketua 1':
    case 'Ketua 2':
      return getKetuaDashboard(user);
    case 'SDM':
      return getSDMDashboard();
    case 'Bendahara':
      return getBendaharaDashboard();
    case 'Bagian Alat':
      return getAlatDashboard();
    case 'Bagian Keamanan':
      return getKeamananDashboard();
    case 'Kepala Kamar':
      return getKepalaKamarDashboard(user);
    case 'Anggota':
      return getAnggotaDashboard(user);
    default:
      return getAnggotaDashboard(user);
  }
};

module.exports = {
  getDashboard,
  getAdminDashboard,
  getKetuaDashboard,
  getSDMDashboard,
  getBendaharaDashboard,
  getAlatDashboard,
  getKeamananDashboard,
  getKepalaKamarDashboard,
  getAnggotaDashboard
};
