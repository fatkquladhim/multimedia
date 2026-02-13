const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get all divisions
 */
const getDivisions = async () => {
  return prisma.division.findMany({
    include: {
      _count: {
        select: { users: true, tasks: true }
      }
    },
    orderBy: { divisionName: 'asc' }
  });
};

/**
 * Get division by ID
 */
const getDivisionById = async (id) => {
  const division = await prisma.division.findUnique({
    where: { id: parseInt(id) },
    include: {
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          memberGrade: true,
          role: { select: { roleName: true } }
        }
      },
      _count: {
        select: { users: true, tasks: true }
      }
    }
  });

  if (!division) {
    throw new Error('Division not found');
  }

  return division;
};

/**
 * Create division
 */
const createDivision = async (data) => {
  const { divisionName, isCyber } = data;

  const existing = await prisma.division.findUnique({
    where: { divisionName }
  });

  if (existing) {
    throw new Error('Division name already exists');
  }

  return prisma.division.create({
    data: {
      divisionName,
      isCyber: isCyber || false
    }
  });
};

/**
 * Update division
 */
const updateDivision = async (id, data) => {
  const { divisionName, isCyber } = data;

  const division = await prisma.division.findUnique({
    where: { id: parseInt(id) }
  });

  if (!division) {
    throw new Error('Division not found');
  }

  if (divisionName && divisionName !== division.divisionName) {
    const existing = await prisma.division.findUnique({
      where: { divisionName }
    });
    if (existing) {
      throw new Error('Division name already exists');
    }
  }

  return prisma.division.update({
    where: { id: parseInt(id) },
    data: {
      divisionName: divisionName || division.divisionName,
      isCyber: isCyber !== undefined ? isCyber : division.isCyber
    }
  });
};

/**
 * Delete division
 */
const deleteDivision = async (id) => {
  const division = await prisma.division.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: { select: { users: true } }
    }
  });

  if (!division) {
    throw new Error('Division not found');
  }

  if (division._count.users > 0) {
    throw new Error('Cannot delete division with assigned users');
  }

  await prisma.division.delete({
    where: { id: parseInt(id) }
  });

  return true;
};

module.exports = {
  getDivisions,
  getDivisionById,
  createDivision,
  updateDivision,
  deleteDivision
};
