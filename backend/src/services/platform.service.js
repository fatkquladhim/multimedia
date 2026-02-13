const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getPlatforms = async () => {
  return prisma.platform.findMany({
    include: {
      _count: {
        select: { users: true, tasks: true }
      }
    },
    orderBy: { platformName: 'asc' }
  });
};

const getPlatformById = async (id) => {
  const platform = await prisma.platform.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: {
        select: { users: true, tasks: true }
      }
    }
  });
  if (!platform) throw new Error('Platform not found');
  return platform;
};

const createPlatform = async (data) => {
  const { platformName } = data;
  const existing = await prisma.platform.findUnique({ where: { platformName } });
  if (existing) throw new Error('Platform name already exists');
  return prisma.platform.create({ data: { platformName } });
};

const updatePlatform = async (id, data) => {
  const { platformName } = data;
  const platform = await prisma.platform.findUnique({ where: { id: parseInt(id) } });
  if (!platform) throw new Error('Platform not found');
  if (platformName && platformName !== platform.platformName) {
    const existing = await prisma.platform.findUnique({ where: { platformName } });
    if (existing) throw new Error('Platform name already exists');
  }
  return prisma.platform.update({
    where: { id: parseInt(id) },
    data: { platformName: platformName || platform.platformName }
  });
};

const deletePlatform = async (id) => {
  const platform = await prisma.platform.findUnique({
    where: { id: parseInt(id) },
    include: { _count: { select: { users: true } } }
  });
  if (!platform) throw new Error('Platform not found');
  if (platform._count.users > 0) throw new Error('Cannot delete platform with assigned users');
  await prisma.platform.delete({ where: { id: parseInt(id) } });
  return true;
};

module.exports = { getPlatforms, getPlatformById, createPlatform, updatePlatform, deletePlatform };
