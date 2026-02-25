const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { dashboardDTO, taskDTO, loanDTO, permitDTO } = require('../dtos');

// Admin Dashboard - Overview of all modules
const getAdminDashboard = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalUsers,
    activeUsers,
    inactiveUsers,
    newUsersThisMonth,
    taskStats,
    totalAssets,
    newAssets,
    goodAssets,
    fairAssets,
    poorAssets,
    totalIncome,
    totalExpense,
    monthlyIncome,
    monthlyExpense,
    recentActivities
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.task.groupBy({
      by: ['status'],
      _count: { id: true }
    }),
    prisma.asset.count(),
    prisma.asset.count({ where: { condition: 'new' } }),
    prisma.asset.count({ where: { condition: 'good' } }),
    prisma.asset.count({ where: { condition: 'fair' } }),
    prisma.asset.count({ where: { condition: 'poor' } }),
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
    // Recent activities (tasks, loans, permits)
    Promise.all([
      prisma.task.findMany({
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: { user: { select: { name: true } } }
      }),
      prisma.assetLoan.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } }, asset: { select: { assetName: true } } }
      }),
      prisma.nightPermit.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } }
      })
    ])
  ]);

  // Process task stats
  const taskSummary = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0
  };
  taskStats.forEach(stat => {
    taskSummary.total += stat._count.id;
    if (stat.status === 'pending') taskSummary.pending = stat._count.id;
    else if (stat.status === 'in_progress') taskSummary.inProgress = stat._count.id;
    else if (stat.status === 'completed') taskSummary.completed = stat._count.id;
    else if (stat.status === 'overdue') taskSummary.overdue = stat._count.id;
  });

  // Build recent activities
  const activities = [];
  recentActivities[0].forEach(task => {
    activities.push({
      id: task.id,
      type: 'task',
      action: task.status,
      description: `Task "${task.title}" ${task.status}`,
      userName: task.user?.name,
      createdAt: task.updatedAt
    });
  });
  recentActivities[1].forEach(loan => {
    activities.push({
      id: loan.id,
      type: 'loan',
      action: loan.status,
      description: `Loan request for "${loan.asset?.assetName}"`,
      userName: loan.user?.name,
      createdAt: loan.createdAt
    });
  });
  recentActivities[2].forEach(permit => {
    activities.push({
      id: permit.id,
      type: 'permit',
      action: permit.status,
      description: `Night permit request`,
      userName: permit.user?.name,
      createdAt: permit.createdAt
    });
  });
  activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    userStats: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      newThisMonth: newUsersThisMonth
    },
    taskStats: taskSummary,
    financialStats: {
      totalIncome: totalIncome._sum.amount || 0,
      totalExpense: totalExpense._sum.amount || 0,
      balance: (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0),
      monthlyIncome: monthlyIncome._sum.amount || 0,
      monthlyExpense: monthlyExpense._sum.amount || 0
    },
    assetStats: {
      total: totalAssets,
      available: newAssets + goodAssets, // new and good condition = available
      inUse: fairAssets,
      maintenance: poorAssets
    },
    recentActivities: activities.slice(0, 10),
    upcomingDeadlines: []
  };
};

// Ketua Dashboard - Division-specific task overview
const getKetuaDashboard = async (user) => {
  const isKetua1 = user.role.roleName === 'Ketua 1';
  const isKetua2 = user.role.roleName === 'Ketua 2';

  // Get division filter
  let divisionFilter = {};
  let divisionCountFilter = {};
  if (isKetua2) {
    const cyberDivision = await prisma.division.findFirst({
      where: { isCyber: true }
    });
    divisionFilter = { divisionId: cyberDivision?.id };
    divisionCountFilter = { id: cyberDivision?.id };
  } else if (isKetua1) {
    const cyberDivision = await prisma.division.findFirst({
      where: { isCyber: true }
    });
    divisionFilter = { NOT: { divisionId: cyberDivision?.id } };
    divisionCountFilter = { NOT: { id: cyberDivision?.id } };
  }

  const [
    totalMembers,
    activeMembers,
    totalDivisions,
    totalPlatforms,
    taskStats,
    topPerformers,
    recentTasks,
    pendingApprovals
  ] = await Promise.all([
    prisma.user.count({ where: { isActive: true, ...divisionFilter } }),
    prisma.user.count({ where: { isActive: true, ...divisionFilter } }),
    prisma.division.count({ where: divisionCountFilter }),
    prisma.platform.count(),
    prisma.task.groupBy({
      by: ['status'],
      where: divisionFilter,
      _count: { id: true }
    }),
    prisma.user.findMany({
      where: { isActive: true, ...divisionFilter },
      select: { 
        id: true, 
        name: true, 
        division: { select: { divisionName: true } },
        totalTechnicalPoints: true,
        _count: { select: { tasks: true } }
      },
      orderBy: { totalTechnicalPoints: 'desc' },
      take: 5
    }),
    prisma.task.findMany({
      where: divisionFilter,
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true } },
        platform: { select: { platformName: true } }
      }
    }),
    // Pending approvals (tasks, permits, loans)
    Promise.all([
      prisma.task.findMany({
        where: { ...divisionFilter, status: 'pending' },
        take: 5,
        select: { id: true, title: true, createdAt: true, user: { select: { name: true } } }
      }),
      prisma.nightPermit.findMany({
        where: { status: 'pending' },
        take: 5,
        select: { id: true, createdAt: true, user: { select: { name: true } } }
      }),
      prisma.assetLoan.findMany({
        where: { status: 'pending' },
        take: 5,
        select: { id: true, createdAt: true, user: { select: { name: true } }, asset: { select: { assetName: true } } }
      })
    ])
  ]);

  // Process task stats
  const taskOverview = {
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0
  };
  taskStats.forEach(stat => {
    if (stat.status === 'pending') taskOverview.pending = stat._count.id;
    else if (stat.status === 'in_progress') taskOverview.inProgress = stat._count.id;
    else if (stat.status === 'completed') taskOverview.completed = stat._count.id;
    else if (stat.status === 'overdue') taskOverview.overdue = stat._count.id;
  });

  // Build pending approvals list
  const approvals = [];
  pendingApprovals[0].forEach(task => {
    approvals.push({
      type: 'task',
      id: task.id,
      title: task.title,
      requesterName: task.user?.name,
      createdAt: task.createdAt
    });
  });
  pendingApprovals[1].forEach(permit => {
    approvals.push({
      type: 'permit',
      id: permit.id,
      title: 'Night Permit',
      requesterName: permit.user?.name,
      createdAt: permit.createdAt
    });
  });
  pendingApprovals[2].forEach(loan => {
    approvals.push({
      type: 'loan',
      id: loan.id,
      title: loan.asset?.assetName || 'Asset Loan',
      requesterName: loan.user?.name,
      createdAt: loan.createdAt
    });
  });
  approvals.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    organizationStats: {
      totalMembers,
      activeMembers,
      divisions: totalDivisions,
      platforms: totalPlatforms
    },
    taskOverview,
    topPerformers: topPerformers.map(u => ({
      userId: u.id,
      userName: u.name,
      divisionName: u.division?.divisionName || null,
      totalPoints: u.totalTechnicalPoints,
      taskCount: u._count.tasks
    })),
    recentTasks,
    pendingApprovals: approvals.slice(0, 10)
  };
};

// SDM Dashboard - Member management overview
const getSDMDashboard = async () => {
  const [
    totalMembers,
    activeMembers,
    gradeStats,
    divisionStats,
    spStats,
    totalReports,
    pendingReview,
    recentViolations,
    newMembers
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.groupBy({
      by: ['memberGrade'],
      where: { isActive: true },
      _count: { id: true }
    }),
    prisma.user.groupBy({
      by: ['divisionId'],
      where: { isActive: true },
      _count: { id: true }
    }),
    prisma.user.groupBy({
      by: ['spStatus'],
      where: { isActive: true },
      _count: { id: true }
    }),
    prisma.disiplinReport.count(),
    prisma.disiplinReport.count({ where: { status: 'pending' } }),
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
        id: true,
        name: true,
        division: { select: { divisionName: true } },
        createdAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
  ]);

  // Get division names for stats
  const divisions = await prisma.division.findMany({
    select: { id: true, divisionName: true }
  });
  const divisionMap = Object.fromEntries(divisions.map(d => [d.id, d.divisionName]));

  // Count SP levels
  let sp1Count = 0, sp2Count = 0, sp3Count = 0;
  spStats.forEach(s => {
    if (s.spStatus === 1) sp1Count = s._count.id;
    else if (s.spStatus === 2) sp2Count = s._count.id;
    else if (s.spStatus === 3) sp3Count = s._count.id;
  });

  return {
    memberStats: {
      total: totalMembers,
      active: activeMembers,
      byGrade: gradeStats.map(g => ({ grade: g.memberGrade, count: g._count.id })),
      byDivision: divisionStats.map(d => ({ 
        divisionName: divisionMap[d.divisionId] || 'Unknown', 
        count: d._count.id 
      }))
    },
    disciplineStats: {
      totalReports: totalReports,
      pendingReview: pendingReview,
      sp1Count,
      sp2Count,
      sp3Count
    },
    newMembers: newMembers.map(m => ({
      id: m.id,
      name: m.name,
      divisionName: m.division?.divisionName || null,
      joinDate: m.createdAt
    })),
    pendingTasks: [] // Placeholder for now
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
    iuranStats,
    pendingConfirmations,
    categoryBreakdown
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
    }),
    prisma.financialLog.count({ where: { status: 'pending' } }),
    prisma.financialLog.groupBy({
      by: ['category'],
      where: { type: 'expense' },
      _sum: { amount: true }
    })
  ]);

  const totalExpenseAmount = totalExpense._sum.amount || 0;
  
  // Calculate monthly trend for last 6 months
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - i, 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - i + 1, 0);
    
    const [income, expense] = await Promise.all([
      prisma.financialLog.aggregate({
        where: { type: 'income', createdAt: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      }),
      prisma.financialLog.aggregate({
        where: { type: 'expense', createdAt: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      })
    ]);
    
    monthlyTrend.push({
      month: monthStart.toISOString().slice(0, 7),
      income: income._sum.amount || 0,
      expense: expense._sum.amount || 0
    });
  }

  return {
    financialOverview: {
      totalIncome: totalIncome._sum.amount || 0,
      totalExpense: totalExpense._sum.amount || 0,
      balance: (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0),
      pendingIncome: 0, // Placeholder
      pendingExpense: pendingConfirmations
    },
    monthlyTrend,
    recentTransactions: recentTransactions.map(t => ({
      id: t.id,
      type: t.type,
      category: t.category,
      amount: t.amount,
      date: t.createdAt,
      description: t.description
    })),
    pendingConfirmations,
    categoryBreakdown: categoryBreakdown.map(c => ({
      category: c.category,
      amount: c._sum.amount || 0,
      percentage: totalExpenseAmount > 0 ? ((c._sum.amount || 0) / totalExpenseAmount * 100) : 0
    }))
  };
};

// Bagian Alat Dashboard - Asset overview
const getAlatDashboard = async () => {
  const [
    totalAssets,
    availableAssets,
    inUseAssets,
    maintenanceAssets,
    activeLoansCount,
    pendingLoansCount,
    overdueLoansCount,
    pendingApprovals,
    activeLoans,
    recentReturns,
    maintenanceNeeded
  ] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.count({ where: { stockAvailable: { gt: 0 } } }),
    prisma.asset.count({ where: { condition: 'fair' } }),
    prisma.asset.count({ where: { condition: 'poor' } }),
    prisma.assetLoan.count({ where: { status: 'active' } }),
    prisma.assetLoan.count({ where: { status: 'pending' } }),
    prisma.assetLoan.count({ 
      where: { 
        status: 'overdue'
      } 
    }),
    prisma.assetLoan.findMany({
      where: { status: 'pending' },
      take: 5,
      include: {
        user: { select: { name: true } },
        asset: { select: { assetName: true } }
      }
    }),
    prisma.assetLoan.findMany({
      where: { status: 'active' },
      take: 5,
      include: {
        user: { select: { name: true } },
        asset: { select: { assetName: true } }
      }
    }),
    prisma.assetLoan.findMany({
      where: { status: 'returned' },
      take: 5,
      orderBy: { actualReturnDate: 'desc' },
      include: {
        user: { select: { name: true } },
        asset: { select: { assetName: true } }
      }
    }),
    prisma.asset.findMany({
      where: { condition: 'poor' },
      select: { id: true, assetName: true, assetCode: true, condition: true }
    })
  ]);

  return {
    assetStats: {
      total: totalAssets,
      available: availableAssets,
      inUse: inUseAssets,
      maintenance: maintenanceAssets
    },
    loanStats: {
      active: activeLoansCount,
      pending: pendingLoansCount,
      overdue: overdueLoansCount
    },
    pendingApprovals,
    activeLoans,
    recentReturns: recentReturns.map(r => ({
      id: r.id,
      assetName: r.asset?.assetName || 'Unknown',
      borrowerName: r.user?.name || 'Unknown',
      returnDate: r.actualReturn,
      condition: 'returned'
    })),
    maintenanceNeeded: maintenanceNeeded.map(m => ({
      id: m.id,
      assetName: m.assetName,
      assetCode: m.assetCode || m.id.toString(),
      condition: m.condition
    }))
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
    recentMonitoring,
    pendingPermits
  ] = await Promise.all([
    prisma.user.findMany({
      where: { kamarId: room.id, isActive: true },
      select: {
        id: true,
        name: true,
        memberGrade: true,
        room: { select: { roomName: true } }
      }
    }),
    prisma.dailyMonitoring.findMany({
      where: { roomId: room.id, createdAt: { gte: todayStart } },
      select: { status: true }
    }),
    prisma.dailyMonitoring.findMany({
      where: { roomId: room.id },
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        room: { select: { roomName: true } }
      }
    }),
    prisma.nightPermit.findMany({
      where: { 
        status: 'pending',
        user: { kamarId: room.id }
      },
      take: 5
    })
  ]);

  // Calculate monitoring stats
  const cleanRooms = todayMonitoring.filter(m => m.status === 'clean').length;
  const dirtyRooms = todayMonitoring.filter(m => m.status === 'dirty').length;
  const moderateRooms = todayMonitoring.filter(m => m.status === 'moderate').length;

  return {
    roomStats: {
      totalRooms: 1,
      totalResidents: roomMembers.length,
      availableBeds: room.capacity - roomMembers.length
    },
    monitoringStats: {
      cleanRooms,
      dirtyRooms,
      moderateRooms,
      lastCheckDate: recentMonitoring[0]?.createdAt || null
    },
    residents: roomMembers.map(m => ({
      id: m.id,
      name: m.name,
      roomName: room.roomName,
      memberGrade: m.memberGrade
    })),
    recentMonitoring: recentMonitoring.map(m => ({
      id: m.id,
      roomName: m.room?.roomName || room.roomName,
      status: m.status,
      date: m.createdAt
    })),
    pendingPermits
  };
};

// Anggota Dashboard - Personal overview
const getAnggotaDashboard = async (user) => {
  // Get user's rank on leaderboard
  const usersWithMorePoints = await prisma.user.count({
    where: {
      isActive: true,
      totalTechnicalPoints: { gt: user.totalTechnicalPoints }
    }
  });
  const rank = usersWithMorePoints + 1;

  const [
    taskStats,
    activeLoans,
    activePermits,
    recentTasks,
    recentPointLogs
  ] = await Promise.all([
    // Task statistics by status - use assignees relation for many-to-many
    prisma.task.groupBy({
      by: ['status'],
      where: {
        assignees: {
          some: {
            userId: user.id
          }
        }
      },
      _count: { id: true }
    }),
    // Active loans - use correct LoanStatus enum values
    prisma.assetLoan.findMany({
      where: { userId: user.id, status: { in: ['active', 'pending', 'approved'] } },
      include: {
        asset: { select: { assetName: true } }
      },
      take: 5
    }),
    // Active permits
    prisma.nightPermit.findMany({
      where: { userId: user.id, status: 'approved', actualReturn: null },
      take: 5
    }),
    // Recent tasks - use assignees relation for many-to-many
    prisma.task.findMany({
      where: {
        assignees: {
          some: {
            userId: user.id
          }
        }
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        platform: { select: { platformName: true } }
      }
    }),
    // Recent point logs
    prisma.pointLog.findMany({
      where: { userId: user.id },
      take: 5,
      orderBy: { createdAt: 'desc' }
    })
  ]);

  // Process task stats
  const taskSummary = {
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    totalPoints: user.totalTechnicalPoints
  };
  taskStats.forEach(stat => {
    if (stat.status === 'pending') taskSummary.pending = stat._count.id;
    else if (stat.status === 'in_progress') taskSummary.inProgress = stat._count.id;
    else if (stat.status === 'completed') taskSummary.completed = stat._count.id;
    else if (stat.status === 'overdue') taskSummary.overdue = stat._count.id;
  });

  return {
    userInfo: {
      name: user.name,
      email: user.email,
      divisionName: user.division?.divisionName || null,
      platformName: user.platform?.platformName || null,
      memberGrade: user.memberGrade,
      totalPoints: user.totalTechnicalPoints,
      rank: rank,
      spStatus: user.spStatus
    },
    taskSummary: taskSummary,
    recentTasks: recentTasks,
    activeLoans: activeLoans,
    activePermits: activePermits,
    pointHistory: recentPointLogs.map(log => ({
      id: log.id,
      points: log.amount,
      type: log.type || 'earned',
      description: log.reason,
      createdAt: log.createdAt
    }))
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
