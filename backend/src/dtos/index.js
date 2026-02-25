/**
 * Data Transfer Objects (DTOs)
 * 
 * This module defines the contract between backend and frontend.
 * All API responses should be transformed through these DTOs to ensure
 * consistent data structure and field naming.
 * 
 * Single Source of Truth: Frontend TypeScript interfaces
 * Backend transforms database models to match frontend expectations.
 */

// ==================== USER DTOs ====================

/**
 * Transform User model for frontend
 * Maps database fields to frontend TypeScript interface
 */
const userDTO = {
  /**
   * Transform single user for API response
   * @param {Object} user - User from Prisma query
   * @returns {Object} User formatted for frontend
   */
  toResponse: (user) => {
    if (!user) return null;
    
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role?.roleName || null,
      divisionId: user.divisionId,
      divisionName: user.division?.divisionName || null,
      platformId: user.platformId,
      platformName: user.platform?.platformName || null,
      kamarId: user.kamarId,
      kamarName: user.kamar?.roomName || null,
      memberGrade: user.memberGrade,
      totalTechnicalPoints: user.totalTechnicalPoints,
      spStatus: user.spStatus,
      isActive: user.isActive,
      permissions: user.role?.permissions || {},
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  },

  /**
   * Transform user list with pagination
   */
  toListResponse: (users, total, page, limit) => ({
    data: users.map(userDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== TASK DTOs ====================

/**
 * Transform Task model for frontend
 * Handles many-to-many relationship with assignees
 */
const taskDTO = {
  /**
   * Transform single task for API response
   * @param {Object} task - Task from Prisma query with assignees
   * @returns {Object} Task formatted for frontend
   */
  toResponse: (task) => {
    if (!task) return null;
    
    // Get first assignee for backward compatibility with single-assignee frontend
    const primaryAssignee = task.assignees?.[0]?.user;
    
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      type: task.type,
      points: task.pointsEarned, // Map pointsEarned -> points
      deadline: task.dueDate, // Map dueDate -> deadline
      fileUrl: task.fileUrl,
      // Single assignee for backward compatibility
      assignedToId: primaryAssignee?.id || null,
      assignedToName: primaryAssignee?.name || null,
      assignedToProfilePicture: primaryAssignee?.profilePicture || null,
      // Division info
      divisionId: task.divisionId,
      divisionName: task.division?.divisionName || null,
      // Platform info
      platformId: task.platformId,
      platformName: task.platform?.platformName || null,
      // Approval workflow
      completedAt: task.completedAt,
      approvedAt: task.approvedAt,
      approvedById: task.approvedByDivision || task.approvedByPlatform,
      approvedByName: null, // Would need additional query
      rejectionReason: task.rejectionNote,
      // All assignees for many-to-many support
      assignees: task.assignees?.map(a => ({
        id: a.user?.id,
        name: a.user?.name,
        memberGrade: a.user?.memberGrade
      })) || [],
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };
  },

  toListResponse: (tasks, total, page, limit) => ({
    data: tasks.map(taskDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== LOAN DTOs ====================

/**
 * Transform AssetLoan model for frontend
 * Maps database field names to frontend expectations
 */
const loanDTO = {
  toResponse: (loan) => {
    if (!loan) return null;
    
    return {
      id: loan.id,
      assetId: loan.assetId,
      assetName: loan.asset?.assetName || null,
      assetCode: loan.asset?.code || null,
      borrowerId: loan.userId, // Map userId -> borrowerId
      borrowerName: loan.user?.name || null,
      borrowerDivision: loan.user?.division?.divisionName || null,
      borrowerProfilePicture: loan.user?.profilePicture || null,
      quantity: loan.quantity,
      status: loan.status,
      requestDate: loan.loanDate, // Map loanDate -> requestDate
      approvedDate: loan.approvedAt,
      approvedById: loan.approvedBy,
      approvedByName: loan.approver?.name || null,
      expectedReturnDate: loan.returnDate, // Map returnDate -> expectedReturnDate
      actualReturnDate: loan.actualReturnDate,
      returnCondition: loan.returnCondition,
      returnNotes: loan.note,
      purpose: loan.purpose,
      notes: loan.note,
      rejectionReason: loan.rejectionReason,
      createdAt: loan.createdAt,
      updatedAt: loan.updatedAt
    };
  },

  toListResponse: (loans, total, page, limit) => ({
    data: loans.map(loanDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== ASSET DTOs ====================

/**
 * Transform Asset model for frontend
 */
const assetDTO = {
  toResponse: (asset) => {
    if (!asset) return null;
    
    return {
      id: asset.id,
      assetCode: asset.code, // Map code -> assetCode
      code: asset.code, // Keep for backward compatibility
      assetName: asset.assetName,
      name: asset.assetName, // Keep for backward compatibility
      description: asset.notes,
      categoryId: null, // Asset uses enum, not relation
      categoryName: asset.category,
      category: asset.category,
      location: asset.location,
      status: asset.status,
      condition: asset.condition,
      purchaseDate: asset.purchaseDate,
      purchasePrice: asset.purchasePrice?.toNumber?.() || asset.purchasePrice,
      currentValue: asset.currentValue?.toNumber?.() || asset.currentValue,
      quantity: asset.stockTotal, // Map stockTotal -> quantity
      availableQuantity: asset.stockAvailable, // Map stockAvailable -> availableQuantity
      imageUrl: asset.image,
      serialNumber: null,
      brand: null,
      model: null,
      notes: asset.notes,
      createdBy: null,
      createdByName: null,
      createdAt: asset.createdAt,
      updatedAt: asset.updatedAt
    };
  },

  toListResponse: (assets, total, page, limit) => ({
    data: assets.map(assetDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== PERMIT DTOs ====================

/**
 * Transform NightPermit model for frontend
 */
const permitDTO = {
  toResponse: (permit) => {
    if (!permit) return null;
    
    return {
      id: permit.id,
      requesterId: permit.userId,
      requesterName: permit.user?.name || null,
      requesterDivision: permit.user?.division?.divisionName || null,
      requesterProfilePicture: permit.user?.profilePicture || null,
      permitType: permit.permitType,
      purpose: permit.reason, // Map reason -> purpose
      destination: permit.destination,
      startDate: permit.startTime, // Map startTime -> startDate
      endDate: permit.endTime, // Map endTime -> endDate
      expectedReturnTime: permit.expectedReturnTime,
      contactNumber: permit.contactNumber,
      status: permit.status,
      approvedById: permit.securityId,
      approvedByName: permit.security?.name || null,
      approvedAt: permit.approvedAt,
      rejectionReason: permit.rejectionNote,
      notes: permit.notes,
      createdAt: permit.createdAt,
      updatedAt: permit.updatedAt
    };
  },

  toListResponse: (permits, total, page, limit) => ({
    data: permits.map(permitDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== FINANCIAL DTOs ====================

/**
 * Transform FinancialLog model for frontend
 */
const financialDTO = {
  toResponse: (financial) => {
    if (!financial) return null;
    
    return {
      id: financial.id,
      type: financial.type,
      category: financial.category,
      amount: financial.amount?.toNumber?.() || financial.amount,
      description: financial.description,
      date: financial.date,
      referenceNumber: financial.referenceNumber,
      paymentMethod: financial.paymentMethod,
      recipient: financial.recipient,
      sender: financial.sender,
      attachmentUrl: financial.evidenceUrl,
      status: financial.status || 'confirmed',
      recordedById: financial.bendaharaId,
      recordedByName: financial.bendahara?.name || null,
      confirmedById: financial.approvedBy,
      confirmedByName: financial.approver?.name || null,
      confirmedAt: financial.confirmedAt,
      notes: financial.notes,
      createdAt: financial.createdAt,
      updatedAt: financial.updatedAt
    };
  },

  toListResponse: (financials, total, page, limit) => ({
    data: financials.map(financialDTO.toResponse),
    pagination: {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  })
};

// ==================== DASHBOARD DTOs ====================

/**
 * Transform dashboard data for frontend
 * Each role has different dashboard structure
 */
const dashboardDTO = {
  // Admin Dashboard
  adminToResponse: (data) => ({
    userStats: {
      total: data.userStats?.total || 0,
      active: data.userStats?.active || 0,
      inactive: data.userStats?.inactive || 0,
      newThisMonth: data.userStats?.newThisMonth || 0
    },
    taskStats: {
      total: data.taskStats?.total || 0,
      pending: data.taskStats?.pending || 0,
      inProgress: data.taskStats?.inProgress || 0,
      completed: data.taskStats?.completed || 0,
      overdue: data.taskStats?.overdue || 0
    },
    financialStats: {
      totalIncome: data.financialStats?.totalIncome || 0,
      totalExpense: data.financialStats?.totalExpense || 0,
      balance: data.financialStats?.balance || 0,
      monthlyIncome: data.financialStats?.monthlyIncome || 0,
      monthlyExpense: data.financialStats?.monthlyExpense || 0
    },
    assetStats: {
      total: data.assetStats?.total || 0,
      available: data.assetStats?.available || 0,
      inUse: data.assetStats?.inUse || 0,
      maintenance: data.assetStats?.maintenance || 0
    },
    recentActivities: data.recentActivities || [],
    upcomingDeadlines: data.upcomingDeadlines || []
  }),

  // Ketua Dashboard
  ketuaToResponse: (data) => ({
    organizationStats: {
      totalMembers: data.organizationStats?.totalMembers || 0,
      activeMembers: data.organizationStats?.activeMembers || 0,
      divisions: data.organizationStats?.divisions || 0,
      platforms: data.organizationStats?.platforms || 0
    },
    taskOverview: {
      pending: data.taskOverview?.pending || 0,
      inProgress: data.taskOverview?.inProgress || 0,
      completed: data.taskOverview?.completed || 0,
      overdue: data.taskOverview?.overdue || 0
    },
    topPerformers: data.topPerformers || [],
    recentTasks: data.recentTasks?.map(taskDTO.toResponse) || [],
    pendingApprovals: data.pendingApprovals || []
  }),

  // SDM Dashboard
  sdmToResponse: (data) => ({
    memberStats: {
      total: data.memberStats?.total || 0,
      active: data.memberStats?.active || 0,
      byGrade: data.memberStats?.byGrade || [],
      byDivision: data.memberStats?.byDivision || []
    },
    disciplineStats: {
      totalReports: data.disciplineStats?.totalReports || 0,
      pendingReview: data.disciplineStats?.pendingReview || 0,
      sp1Count: data.disciplineStats?.sp1Count || 0,
      sp2Count: data.disciplineStats?.sp2Count || 0,
      sp3Count: data.disciplineStats?.sp3Count || 0
    },
    newMembers: data.newMembers || [],
    pendingTasks: data.pendingTasks || []
  }),

  // Bendahara Dashboard
  bendaharaToResponse: (data) => ({
    financialOverview: {
      totalIncome: data.financialOverview?.totalIncome || 0,
      totalExpense: data.financialOverview?.totalExpense || 0,
      balance: data.financialOverview?.balance || 0,
      pendingIncome: data.financialOverview?.pendingIncome || 0,
      pendingExpense: data.financialOverview?.pendingExpense || 0
    },
    monthlyTrend: data.monthlyTrend || [],
    recentTransactions: data.recentTransactions || [],
    pendingConfirmations: data.pendingConfirmations || 0,
    categoryBreakdown: data.categoryBreakdown || []
  }),

  // Anggota Dashboard
  anggotaToResponse: (data) => ({
    userInfo: {
      name: data.userInfo?.name || null,
      email: data.userInfo?.email || null,
      divisionName: data.userInfo?.divisionName || null,
      platformName: data.userInfo?.platformName || null,
      memberGrade: data.userInfo?.memberGrade || 'E',
      totalPoints: data.userInfo?.totalPoints || 0,
      rank: data.userInfo?.rank || 0,
      spStatus: data.userInfo?.spStatus || 0
    },
    taskSummary: {
      pending: data.taskSummary?.pending || 0,
      inProgress: data.taskSummary?.inProgress || 0,
      completed: data.taskSummary?.completed || 0,
      overdue: data.taskSummary?.overdue || 0,
      totalPoints: data.taskSummary?.totalPoints || 0
    },
    recentTasks: data.recentTasks?.map(taskDTO.toResponse) || [],
    activeLoans: data.activeLoans?.map(loanDTO.toResponse) || [],
    activePermits: data.activePermits?.map(permitDTO.toResponse) || [],
    pointHistory: data.pointHistory || []
  }),

  // Bagian Alat Dashboard
  alatToResponse: (data) => ({
    assetStats: {
      total: data.assetStats?.total || 0,
      available: data.assetStats?.available || 0,
      inUse: data.assetStats?.inUse || 0,
      maintenance: data.assetStats?.maintenance || 0
    },
    loanStats: {
      active: data.loanStats?.active || 0,
      pending: data.loanStats?.pending || 0,
      overdue: data.loanStats?.overdue || 0
    },
    pendingApprovals: data.pendingApprovals?.map(loanDTO.toResponse) || [],
    activeLoans: data.activeLoans?.map(loanDTO.toResponse) || [],
    recentReturns: data.recentReturns || [],
    maintenanceNeeded: data.maintenanceNeeded || []
  }),

  // Kepala Kamar Dashboard
  kepalaKamarToResponse: (data) => ({
    roomStats: {
      totalRooms: data.roomStats?.totalRooms || 0,
      totalResidents: data.roomStats?.totalResidents || 0,
      availableBeds: data.roomStats?.availableBeds || 0
    },
    monitoringStats: {
      cleanRooms: data.monitoringStats?.cleanRooms || 0,
      dirtyRooms: data.monitoringStats?.dirtyRooms || 0,
      moderateRooms: data.monitoringStats?.moderateRooms || 0,
      lastCheckDate: data.monitoringStats?.lastCheckDate || null
    },
    residents: data.residents || [],
    recentMonitoring: data.recentMonitoring || [],
    pendingPermits: data.pendingPermits?.map(permitDTO.toResponse) || []
  })
};

// ==================== REQUEST DTOs ====================

/**
 * Transform frontend request to backend format
 * Used when receiving data from frontend
 */
const requestDTO = {
  /**
   * Transform permit request from frontend to backend format
   */
  permitToBackend: (data) => ({
    reason: data.reason || data.purpose,
    startTime: data.startTime || data.startDate,
    endTime: data.endTime || data.endDate,
    destination: data.destination,
    permitType: data.permitType,
    contactNumber: data.contactNumber,
    notes: data.notes
  }),

  /**
   * Transform task request from frontend to backend format
   */
  taskToBackend: (data) => ({
    title: data.title,
    description: data.description,
    priority: data.priority,
    type: data.type,
    pointsEarned: data.points, // Map points -> pointsEarned
    dueDate: data.deadline, // Map deadline -> dueDate
    divisionId: data.divisionId,
    platformId: data.platformId,
    fileUrl: data.fileUrl
  }),

  /**
   * Transform loan request from frontend to backend format
   */
  loanToBackend: (data) => ({
    assetId: data.assetId,
    quantity: data.quantity,
    purpose: data.purpose,
    loanDate: new Date(), // Set current date as loan date
    returnDate: data.expectedReturnDate, // Map expectedReturnDate -> returnDate
    note: data.notes
  })
};

module.exports = {
  userDTO,
  taskDTO,
  loanDTO,
  assetDTO,
  permitDTO,
  financialDTO,
  dashboardDTO,
  requestDTO
};
