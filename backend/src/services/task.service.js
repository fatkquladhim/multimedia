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
  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.divisionId) where.divisionId = parseInt(filters.divisionId);
  if (filters.platformId) where.platformId = parseInt(filters.platformId);
  if (filters.status) where.status = filters.status;

  // Anggota can only see their own tasks
  if (user && user.role?.roleName === 'Anggota') {
    where.userId = user.id;
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { id: true, name: true, memberGrade: true } },
        division: { select: { id: true, divisionName: true } },
        platform: { select: { id: true, platformName: true } }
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
    include: {
      user: { select: { id: true, name: true, email: true, memberGrade: true } },
      division: { select: { id: true, divisionName: true, isCyber: true } },
      platform: { select: { id: true, platformName: true } }
    }
  });

  if (!task) throw new Error('Task not found');

  // Check access for Anggota
  if (user && user.role?.roleName === 'Anggota' && task.userId !== user.id) {
    throw new Error('Access denied');
  }

  return task;
};

/**
 * Submit new task
 */
const submitTask = async (userId, taskData) => {
  const { title, description, fileUrl, divisionId, platformId } = taskData;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { divisionId: true }
  });

  const task = await prisma.task.create({
    data: {
      userId,
      title,
      description,
      fileUrl,
      divisionId: divisionId || user.divisionId,
      platformId: platformId ? parseInt(platformId) : null,
      status: 'pending'
    },
    include: {
      division: { select: { divisionName: true } },
      platform: { select: { platformName: true } }
    }
  });

  return task;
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
      status: 'approved_division',
      approvedByDivision: approverId
    }
  });

  return updatedTask;
};

/**
 * Approve task by platform head
 */
const approveByPlatform = async (taskId, approverId, pointsEarned = 10) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');
  if (task.status !== 'approved_division') throw new Error('Task must be approved by division first');

  // Update task and user points in transaction
  const result = await prisma.$transaction(async (tx) => {
    // Update task
    const updatedTask = await tx.task.update({
      where: { id: parseInt(taskId) },
      data: {
        status: 'approved_platform',
        approvedByPlatform: approverId,
        pointsEarned
      }
    });

    // Add point log
    await tx.pointLog.create({
      data: {
        userId: task.userId,
        amount: pointsEarned,
        reason: `Task approved: ${task.title}`,
        taskId: task.id
      }
    });

    // Update user total points
    await tx.user.update({
      where: { id: task.userId },
      data: {
        totalTechnicalPoints: { increment: pointsEarned }
      }
    });

    return updatedTask;
  });

  // Recalculate grade
  await updateUserGrade(task.userId);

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
  if (task.status === 'approved_platform') throw new Error('Cannot reject approved task');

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
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');
  if (task.userId !== userId) throw new Error('Access denied');
  if (task.status !== 'pending') throw new Error('Can only update pending tasks');

  return prisma.task.update({
    where: { id: parseInt(taskId) },
    data: {
      title: taskData.title,
      description: taskData.description,
      fileUrl: taskData.fileUrl,
      platformId: taskData.platformId ? parseInt(taskData.platformId) : null
    }
  });
};

/**
 * Delete task
 */
const deleteTask = async (taskId, userId) => {
  const task = await prisma.task.findUnique({
    where: { id: parseInt(taskId) }
  });

  if (!task) throw new Error('Task not found');
  if (task.userId !== userId) throw new Error('Access denied');
  if (task.status !== 'pending') throw new Error('Can only delete pending tasks');

  await prisma.task.delete({
    where: { id: parseInt(taskId) }
  });

  return true;
};

module.exports = {
  getTasks,
  getTaskById,
  submitTask,
  approveByDivision,
  approveByPlatform,
  rejectTask,
  updateTask,
  deleteTask,
  updateUserGrade,
  calculateGrade
};
