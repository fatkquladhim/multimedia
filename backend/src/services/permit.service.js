const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { permitDTO, requestDTO } = require('../dtos');

const getPermits = async (page = 1, limit = 20, filters = {}, user = null) => {
  const skip = (page - 1) * limit;
  const where = {};

  // Anggota can only see their own permits
  if (user && user.role?.roleName === 'Anggota') {
    where.userId = user.id;
  }

  if (filters.userId) where.userId = parseInt(filters.userId);
  if (filters.status) where.status = filters.status;
  if (filters.permitType) where.permitType = filters.permitType;

  const [permits, total] = await Promise.all([
    prisma.nightPermit.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { 
          select: { 
            id: true, 
            name: true, 
            memberGrade: true,
            division: { select: { divisionName: true } }
          } 
        },
        security: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.nightPermit.count({ where })
  ]);

  // Transform using DTO
  return {
    permits: permits.map(permitDTO.toResponse),
    total
  };
};

const submitPermit = async (userId, data) => {
  // Use DTO to transform request
  const backendData = requestDTO.permitToBackend(data);
  const { reason, startTime, endTime, destination, permitType, contactNumber, notes } = backendData;

  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { memberGrade: true, spStatus: true }
  });

  if (!user) throw new Error('User not found');

  // Check SP status - SP2 and SP3 cannot submit permits
  if (user.spStatus >= 2) {
    throw new Error('Cannot submit permit while under SP2 or SP3');
  }

  // Grade A gets auto-approval
  const isAutoApproved = user.memberGrade === 'A';

  const permit = await prisma.nightPermit.create({
    data: {
      userId,
      reason,
      destination,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      permitType,
      contactNumber,
      notes,
      status: isAutoApproved ? 'approved' : 'pending',
      isAutoApproved
    },
    include: {
      user: { 
        select: { 
          id: true, 
          name: true, 
          memberGrade: true,
          division: { select: { divisionName: true } }
        } 
      }
    }
  });

  // Transform using DTO
  return permitDTO.toResponse(permit);
};

const approvePermit = async (permitId, securityId) => {
  const permit = await prisma.nightPermit.findUnique({
    where: { id: parseInt(permitId) }
  });

  if (!permit) throw new Error('Permit not found');
  if (permit.status !== 'pending') throw new Error('Permit is not in pending status');

  return prisma.nightPermit.update({
    where: { id: parseInt(permitId) },
    data: { status: 'approved', securityId }
  });
};

const rejectPermit = async (permitId, securityId, rejectionNote) => {
  const permit = await prisma.nightPermit.findUnique({
    where: { id: parseInt(permitId) }
  });

  if (!permit) throw new Error('Permit not found');
  if (permit.status !== 'pending') throw new Error('Permit is not in pending status');

  return prisma.nightPermit.update({
    where: { id: parseInt(permitId) },
    data: { status: 'rejected', securityId, rejectionNote }
  });
};

const confirmReturn = async (permitId) => {
  const permit = await prisma.nightPermit.findUnique({
    where: { id: parseInt(permitId) },
    include: { user: true }
  });

  if (!permit) throw new Error('Permit not found');
  if (permit.status !== 'approved') throw new Error('Permit is not approved');

  const actualReturn = new Date();
  const isLate = actualReturn > permit.endTime;

  await prisma.nightPermit.update({
    where: { id: parseInt(permitId) },
    data: { actualReturn }
  });

  // If late, could trigger notification to SDM and Kepala Kamar
  // For now, just return the status

  return { actualReturn, isLate };
};

const getActivePermits = async () => {
  const now = new Date();
  return prisma.nightPermit.findMany({
    where: {
      status: 'approved',
      endTime: { gte: now }
    },
    include: {
      user: { select: { id: true, name: true, memberGrade: true } }
    }
  });
};

module.exports = { getPermits, submitPermit, approvePermit, rejectPermit, confirmReturn, getActivePermits };
