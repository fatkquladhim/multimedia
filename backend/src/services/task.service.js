const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Grade thresholds for auto-tiering
const GRADE_THRESHOLDS = { A: 1000, B: 500, C: 200, D: 50, E: 0 };

/**
 * Calculate grade based on points and SP status
 */
const calculateGrade = (totalPoints, spStatus) => {
  let baseGrade = 'E';
  if (totalPoints >= GRADE_THRESHOLDS.A) baseGrade = 'A';
  else if (totalPoints >= GRADE_THRESHOLDS.B) baseGrade = 'B';
  else if (totalPoints >= GRADE_THRESHOLDS.C) baseGrade = 'C';
  else if (totalPoints >= GRADE_THRESHOLDS.D) baseGrade = 'D';
  
  const gradeOrder = ['A', 'B', 'C', 'D', 'E'];
  const currentIndex = gradeOrder.indexOf(baseGrade);
  const penalizedIndex = Math.min(currentIndex + spStatus, 4);
  return gradeOrder[penalizedIndex];
};

/**
 * Update user grade based on points and SP status
 */
const updateUserGrade = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { totalTechnicalPoints: true, spStatus: true }
  });
  
  const newGrade = calculateGrade(user.totalTechnicalPoints, user.spStatus);
  await prisma.user.update({
    where: { id: userId },
    data: { memberGrade: newGrade }
  });
  return newGrade;
};

/**
 * Get all tasks with filters
 */
const getTasks = async (page = 1, limit = 10, filters = {}, user = null) => {
  const skip = (page - 1) * limit;
  const where = {};

  // Apply division filter for Ketua 1 vs Ketua 2
  if (user && user.role?.roleName === 'Ketua 1') {
    where.division = { isCyber: false };
  } else if (user && user.role?.roleName === 'Ketua 2') {
    where.division = { isCyber: true };
  }

  // Apply filters
  if (filters.divisionId) where.divisionId = parseInt(filters.divisionId);
  if (filters.platformId) where.platformId = parseInt(filters.platformId);
  if (filters.status) where.status = filters.status;
  if (filters.type) where.type = filters.type;
  if (filters.priority) where.priority = filters.priority;

  // Anggota can only see their assigned tasks
  if (user && user.role?.roleName === 'Anggota') {
    where.assignees = {
      some: { userId: user.id }
    };
  }

  // Filter by assigned user
  if (filters.assignedTo) {
    where.assignees = {
      some: { userId: parseInt(filters.assignedTo) }
    };
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        title: true,
        description: true,
        type: true,
        priority: true,
        status: true,
        pointsEarned: true,
        dueDate: true,
        fileUrl: true,
        createdAt: true,
        updatedAt: true,
        division: { select: { id: true, divisionName: true } },
        platform: { select: { id: true, platformName: true, type: true } },
        assignees: {
          select: {
            user: { select: { id: true, nim: true, name: true, memberGrade: true } }
          }
        },
        _count: {
          select: { assignees: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.task.count({ where })
  ]);

  return { tasks, total };
};

/**
 * Get task by ID
 */
const getTaskById = async (id, user = null) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      priority: true,
      status: true,
      pointsEarned: true,
      dueDate: true,
      fileUrl: true,
      approvedByDivision: true,
      approvedByPlatform: true,
      rejectedBy: true,
      rejectionNote: true,
      createdAt: true,
      updatedAt: true,
      division: { select: { id: true, divisionName: true, isCyber: true } },
      platform: { select: { id: true, platformName: true, type: true } },
      assignees: {
        select: {
          user: { 
            select: { 
              id: true, 
              nim: true, 
              name: true, 
              email: true, 
              memberGrade: true,
              profileImage: true
            } 
          }
        }
      }
    }
  });

  if (!task) throw new Error('Task not found');

  // Check access for Anggota
  if (user && user.role?.roleName === 'Anggota') {
    const isAssigned = task.assignees.some(a => a.user.id === user.id);
    if (!isAssigned) throw new Error('Access denied');
  }

  return task;
};

/**
 * Submit new task
 */
const submitTask = async (userId, taskData) => {
  const { title, description, fileUrl, divisionId, platformId, type, priority, dueDate, assignedTo, points } = taskData;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { divisionId: true }
  });

  // Create task with assignees
  const task = await prisma.task.create({
    data: {
      title,
      description,
      fileUrl,
      type: type || 'regular',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      pointsEarned: points || 0,
      divisionId: divisionId || user.divisionId,
      platformId: platformId ? parseInt(platformId) : null,
      status: 'pending',
      assignees: {
        create: (assignedTo || [userId]).map(uid => ({
          userId: parseInt(uid)
        }))
      }
    },
    include: {
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } },
      assignees: {
        select: {
          user: { select: { id: true, nim: true, name: true } }
        }
      }
    }
  });

  return task;
};

/**
 * Update task status (for workflow)
 */
const updateTaskStatus = async (taskId, status, user = null) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: { status },
    include: {
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } }
    }
  });
};

/**
 * Approve task by division head
 */
const approveByDivision = async (taskId, approverId) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
    include: { division: true }
  });

  if (!task) throw new Error('Task not found');
  if (task.status !== 'pending') throw new Error('Task is not in pending status');

  const updatedTask = await prisma.task.update({
    where: { id: parseInt(taskId) },
    data: {
      status: 'in_progress',
      approvedByDivision: approverId
    }
  });

  return updatedTask;
};

/**
 * Submit task for approval
 */
const submitForApproval = async (taskId, userId, submitData) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
    include: { assignees: true }
  });

  if (!task) throw new Error('Task not found');
  
  // Check if user is assigned to this task
  const isAssigned = task.assignees.some(a => a.userId === userId);
  if (!isAssigned) throw new Error('Access denied');

  if (task.status !== 'in_progress') throw new Error('Task must be in progress to submit');

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: {
      status: 'submitted',
      fileUrl: submitData.fileUrl || task.fileUrl
    }
  });
};

/**
 * Approve task (final approval)
 */
const approveTask = async (taskId, approverId, pointsEarned = 10) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');
  if (task.status !== 'submitted') throw new Error('Task must be submitted for approval');

  // Update task and user points in transaction
  const result = await prisma.$transaction(async (tx) => {
    // Update task
    const updatedTask = await tx.task.update({
      where: { id: parseInt(taskId) },
      data: {
        status: 'approved',
        approvedByPlatform: approverId,
        pointsEarned
      }
    });

    // Add point logs for all assignees
    for (const assignee of await tx.taskAssignment.findMany({ where: { taskId: task.id } })) {
      await tx.pointLog.create({
        data: {
          userId: assignee.userId,
          amount: pointsEarned,
          reason: `Task approved: ${task.title}`,
          type: 'earned',
          source: 'task',
          referenceId: task.id
        }
      });

      // Update user total points
      await tx.user.update({
        where: { id: assignee.userId },
        data: {
          totalTechnicalPoints: { increment: pointsEarned }
        }
      });
    }

    return updatedTask;
  });

  // Recalculate grades for all assignees
  const assignees = await prisma.taskAssignment.findMany({ where: { taskId: task.id } });
  for (const assignee of assignees) {
    await updateUserGrade(assignee.userId);
  }

  return result;
};

/**
 * Reject task
 */
const rejectTask = async (taskId, rejecterId, rejectionNote) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');
  if (task.status === 'approved') throw new Error('Cannot reject approved task');

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: {
      status: 'rejected',
      rejectedBy: rejecterId,
      rejectionNote
    }
  });
};

/**
 * Update task
 */
const updateTask = async (taskId, userId, taskData) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
    include: { assignees: true }
  });

  if (!task) throw new Error('Task not found');
  
  // Check if user is assigned to this task
  const isAssigned = task.assignees.some(a => a.userId === userId);
  if (!isAssigned) throw new Error('Access denied');
  
  if (task.status !== 'pending') throw new Error('Can only update pending tasks');

  const updateData = {
    title: taskData.title,
    description: taskData.description,
    fileUrl: taskData.fileUrl,
    type: taskData.type,
    priority: taskData.priority,
    dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
    platformId: taskData.platformId ? parseInt(taskData.platformId) : null
  };

  // Update assignees if provided
  if (taskData.assignedTo && taskData.assignedTo.length > 0) {
    await prisma.taskAssignment.deleteMany({ where: { taskId: parseInt(taskId) } });
    await prisma.taskAssignment.createMany({
      data: taskData.assignedTo.map(uid => ({
        taskId: parseInt(taskId),
        userId: parseInt(uid)
      }))
    });
  }

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: updateData,
    include: {
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } },
      assignees: {
        select: { user: { select: { id: true, nim: true, name: true } } }
      }
    }
  });
};

/**
 * Delete task
 */
const deleteTask = async (taskId, userId) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) },
    include: { assignees: true }
  });

  if (!task) throw new Error('Task not found');
  
  // Check if user is assigned to this task
  const isAssigned = task.assignees.some(a => a.userId === userId);
  if (!isAssigned) throw new Error('Access denied');
  
  if (task.status !== 'pending') throw new Error('Can only delete pending tasks');

  await prisma.taskAssignment.deleteMany({ where: { taskId: parseInt(taskId) } });
  await prisma.task.delete({
    where: { id: parseInt(taskId) }
  });

  return true;
};

/**
 * Get task statistics
 */
const getTaskStats = async (user = null) => {
  const where = {};

  // Apply division filter for Ketua roles
  if (user && user.role?.roleName === 'Ketua 1') {
    where.division = { isCyber: false };
  } else if (user && user.role?.roleName === 'Ketua 2') {
    where.division = { isCyber: true };
  }

  const [total, pending, inProgress, submitted, approved, rejected, byPriority, byType] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'pending' } }),
    prisma.task.count({ where: { ...where, status: 'in_progress' } }),
    prisma.task.count({ where: { ...where, status: 'submitted' } }),
    prisma.task.count({ where: { ...where, status: 'approved' } }),
    prisma.task.count({ where: { ...where, status: 'rejected' } }),
    prisma.task.groupBy({
      by: ['priority'],
      where,
      _count: { id: true }
    }),
    prisma.task.groupBy({
      by: ['type'],
      where,
      _count: { id: true }
    })
  ]);

  const priorityStats = { low: 0, medium: 0, high: 0, urgent: 0 };
  for (const p of byPriority) {
    priorityStats[p.priority] = p._count.id;
  }

  const typeStats = { regular: 0, project: 0, event: 0, training: 0 };
  for (const t of byType) {
    typeStats[t.type] = t._count.id;
  }

  return {
    total,
    pending,
    inProgress,
    submitted,
    approved,
    rejected,
    byPriority: priorityStats,
    byType: typeStats
  };
};

/**
 * Get my tasks (for current user)
 */
const getMyTasks = async (userId, filters = {}) => {
  const where = {
    assignees: { some: { userId } }
  };

  if (filters.status) where.status = filters.status;

  const tasks = await prisma.task.findMany({
    where,
    select: {
      id: true,
      title: true,
      type: true,
      priority: true,
      status: true,
      pointsEarned: true,
      dueDate: true,
      platform: { select: { id: true, platformName: true } },
      division: { select: { id: true, divisionName: true } }
    },
    orderBy: { dueDate: 'asc' },
    take: filters.limit || 10
  });

  return tasks;
};

/**
 * Get tasks pending approval (for approvers)
 */
const getPendingApproval = async (user, filters = {}) => {
  const where = {
    status: 'submitted'
  };

  // Apply division filter for Ketua roles
  if (user.role?.roleName === 'Ketua 1') {
    where.division = { isCyber: false };
  } else if (user.role?.roleName === 'Ketua 2') {
    where.division = { isCyber: true };
  }

  const tasks = await prisma.task.findMany({
    where,
    select: {
      id: true,
      title: true,
      type: true,
      priority: true,
      dueDate: true,
      createdAt: true,
      division: { select: { id: true, divisionName: true } },
      platform: { select: { id: true, platformName: true } },
      assignees: {
        select: {
          user: { select: { id: true, nim: true, name: true } }
        }
      }
    },
    orderBy: { submittedAt: 'desc' },
    take: filters.limit || 10
  });

  return tasks;
};

module.exports = {
  getTasks,
  getTaskById,
  submitTask,
  updateTaskStatus,
  approveByDivision,
  submitForApproval,
  approveTask,
  rejectTask,
  updateTask,
  deleteTask,
  updateUserGrade,
  calculateGrade,
  getTaskStats,
  getMyTasks,
  getPendingApproval
};
