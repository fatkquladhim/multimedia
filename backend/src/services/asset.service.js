const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const GRADE_PRIORITY = { A: 1, B: 2, C: 3, D: 4, E: 5 };

const getAssets = async (filters = {}) => {
  const where = {};
  if (filters.isForRental !== undefined) where.isForRental = filters.isForRental === 'true';
  
  return prisma.asset.findMany({
    where,
    orderBy: { assetName: 'asc' }
  });
};

const getAssetById = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id: parseInt(id) },
    include: {
      loans: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } }
      }
    }
  });
  if (!asset) throw new Error('Asset not found');
  return asset;
};

const createAsset = async (data) => {
  const { assetName, minGradeRequired, stockTotal, isForRental, rentalPrice } = data;
  return prisma.asset.create({
    data: {
      assetName,
      minGradeRequired: minGradeRequired || 'E',
      stockTotal: parseInt(stockTotal),
      stockAvailable: parseInt(stockTotal),
      isForRental: isForRental || false,
      rentalPrice: rentalPrice ? parseFloat(rentalPrice) : null
    }
  });
};

const updateAsset = async (id, data) => {
  const asset = await prisma.asset.findUnique({ where: { id: parseInt(id) } });
  if (!asset) throw new Error('Asset not found');

  const updateData = {};
  if (data.assetName) updateData.assetName = data.assetName;
  if (data.minGradeRequired) updateData.minGradeRequired = data.minGradeRequired;
  if (data.stockTotal !== undefined) {
    const diff = parseInt(data.stockTotal) - asset.stockTotal;
    updateData.stockTotal = parseInt(data.stockTotal);
    updateData.stockAvailable = asset.stockAvailable + diff;
  }
  if (data.isForRental !== undefined) updateData.isForRental = data.isForRental;
  if (data.rentalPrice !== undefined) updateData.rentalPrice = data.rentalPrice ? parseFloat(data.rentalPrice) : null;

  return prisma.asset.update({
    where: { id: parseInt(id) },
    data: updateData
  });
};

const deleteAsset = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id: parseInt(id) },
    include: { _count: { select: { loans: true } } }
  });
  if (!asset) throw new Error('Asset not found');
  if (asset._count.loans > 0) throw new Error('Cannot delete asset with loan history');
  
  await prisma.asset.delete({ where: { id: parseInt(id) } });
  return true;
};

const checkAvailability = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id: parseInt(id) },
    select: { stockAvailable: true, stockTotal: true }
  });
  if (!asset) throw new Error('Asset not found');
  return {
    available: asset.stockAvailable,
    total: asset.stockTotal,
    isAvailable: asset.stockAvailable > 0
  };
};

module.exports = { getAssets, getAssetById, createAsset, updateAsset, deleteAsset, checkAvailability, GRADE_PRIORITY };
