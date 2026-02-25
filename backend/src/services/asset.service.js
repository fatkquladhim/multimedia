const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const GRADE_PRIORITY = { A: 1, B: 2, C: 3, D: 4, E: 5 };

/**
 * Get all assets with filters
 */
const getAssets = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (filters.isForRental !== undefined) where.isForRental = filters.isForRental === 'true';
  if (filters.category) where.category = filters.category;
  if (filters.status) where.status = filters.status;
  if (filters.condition) where.condition = filters.condition;
  if (filters.search) {
    where.OR = [
      { assetName: { contains: filters.search, mode: 'insensitive' } },
      { code: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  const [assets, total] = await Promise.all([
    prisma.asset.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        code: true,
        assetName: true,
        category: true,
        status: true,
        condition: true,
        location: true,
        minGradeRequired: true,
        stockTotal: true,
        stockAvailable: true,
        isForRental: true,
        rentalPrice: true,
        purchasePrice: true,
        currentValue: true,
        image: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { loans: true }
        }
      },
      orderBy: { assetName: 'asc' }
    }),
    prisma.asset.count({ where })
  ]);

  return { assets, total };
};

/**
 * Get asset by ID
 */
const getAssetById = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      code: true,
      assetName: true,
      category: true,
      status: true,
      condition: true,
      location: true,
      minGradeRequired: true,
      stockTotal: true,
      stockAvailable: true,
      isForRental: true,
      rentalPrice: true,
      purchaseDate: true,
      purchasePrice: true,
      currentValue: true,
      image: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
      loans: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          quantity: true,
          purpose: true,
          status: true,
          loanDate: true,
          returnDate: true,
          actualReturnDate: true,
          user: { 
            select: { 
              id: true, 
              nim: true, 
              name: true 
            } 
          }
        }
      },
      _count: {
        select: { loans: true }
      }
    }
  });
  if (!asset) throw new Error('Asset not found');
  return asset;
};

/**
 * Create new asset
 */
const createAsset = async (data) => {
  const { 
    code, 
    assetName, 
    category, 
    status, 
    condition, 
    location, 
    minGradeRequired, 
    stockTotal, 
    isForRental, 
    rentalPrice,
    purchaseDate,
    purchasePrice,
    currentValue,
    image,
    notes
  } = data;

  // Check if code already exists
  const existingCode = await prisma.asset.findUnique({
    where: { code }
  });

  if (existingCode) {
    throw new Error('Asset code already exists');
  }

  return prisma.asset.create({
    data: {
      code,
      assetName,
      category: category || 'other',
      status: status || 'available',
      condition: condition || 'good',
      location: location || null,
      minGradeRequired: minGradeRequired || 'E',
      stockTotal: parseInt(stockTotal),
      stockAvailable: parseInt(stockTotal),
      isForRental: isForRental || false,
      rentalPrice: rentalPrice ? parseFloat(rentalPrice) : null,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
      purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
      currentValue: currentValue ? parseFloat(currentValue) : null,
      image: image || null,
      notes: notes || null
    }
  });
};

/**
 * Update asset
 */
const updateAsset = async (id, data) => {
  const asset = await prisma.asset.findUnique({ where: { id: parseInt(id) } });
  if (!asset) throw new Error('Asset not found');

  const updateData = {};
  if (data.code && data.code !== asset.code) {
    const existingCode = await prisma.asset.findUnique({ where: { code: data.code } });
    if (existingCode) throw new Error('Asset code already exists');
    updateData.code = data.code;
  }
  if (data.assetName) updateData.assetName = data.assetName;
  if (data.category) updateData.category = data.category;
  if (data.status) updateData.status = data.status;
  if (data.condition) updateData.condition = data.condition;
  if (data.location !== undefined) updateData.location = data.location;
  if (data.minGradeRequired) updateData.minGradeRequired = data.minGradeRequired;
  if (data.stockTotal !== undefined) {
    const diff = parseInt(data.stockTotal) - asset.stockTotal;
    updateData.stockTotal = parseInt(data.stockTotal);
    updateData.stockAvailable = Math.max(0, asset.stockAvailable + diff);
  }
  if (data.stockAvailable !== undefined) updateData.stockAvailable = parseInt(data.stockAvailable);
  if (data.isForRental !== undefined) updateData.isForRental = data.isForRental;
  if (data.rentalPrice !== undefined) updateData.rentalPrice = data.rentalPrice ? parseFloat(data.rentalPrice) : null;
  if (data.purchaseDate !== undefined) updateData.purchaseDate = data.purchaseDate ? new Date(data.purchaseDate) : null;
  if (data.purchasePrice !== undefined) updateData.purchasePrice = data.purchasePrice ? parseFloat(data.purchasePrice) : null;
  if (data.currentValue !== undefined) updateData.currentValue = data.currentValue ? parseFloat(data.currentValue) : null;
  if (data.image !== undefined) updateData.image = data.image;
  if (data.notes !== undefined) updateData.notes = data.notes;

  return prisma.asset.update({
    where: { id: parseInt(id) },
    data: updateData
  });
};

/**
 * Delete asset
 */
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

/**
 * Check asset availability
 */
const checkAvailability = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id: parseInt(id) },
    select: { 
      stockAvailable: true, 
      stockTotal: true, 
      status: true,
      condition: true
    }
  });
  if (!asset) throw new Error('Asset not found');
  return {
    available: asset.stockAvailable,
    total: asset.stockTotal,
    isAvailable: asset.stockAvailable > 0 && asset.status === 'available' && asset.condition !== 'poor'
  };
};

/**
 * Get asset statistics
 */
const getAssetStats = async () => {
  const [total, available, inUse, maintenance, damaged, lost, byCategory, byCondition, totalValue] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.count({ where: { status: 'available' } }),
    prisma.asset.count({ where: { status: 'in_use' } }),
    prisma.asset.count({ where: { status: 'maintenance' } }),
    prisma.asset.count({ where: { status: 'damaged' } }),
    prisma.asset.count({ where: { status: 'lost' } }),
    prisma.asset.groupBy({
      by: ['category'],
      _count: { id: true }
    }),
    prisma.asset.groupBy({
      by: ['condition'],
      _count: { id: true }
    }),
    prisma.asset.aggregate({
      _sum: { currentValue: true }
    })
  ]);

  const categoryStats = { electronics: 0, furniture: 0, equipment: 0, vehicle: 0, other: 0 };
  for (const c of byCategory) {
    categoryStats[c.category] = c._count.id;
  }

  const conditionStats = { new: 0, good: 0, fair: 0, poor: 0 };
  for (const c of byCondition) {
    conditionStats[c.condition] = c._count.id;
  }

  return {
    total,
    available,
    inUse,
    maintenance,
    damaged,
    lost,
    totalValue: totalValue._sum.currentValue || 0,
    byCategory: categoryStats,
    byCondition: conditionStats
  };
};

/**
 * Get active loans for asset
 */
const getActiveLoans = async (assetId) => {
  return prisma.assetLoan.findMany({
    where: {
      assetId: parseInt(assetId),
      status: { in: ['pending', 'approved', 'active'] }
    },
    select: {
      id: true,
      quantity: true,
      purpose: true,
      status: true,
      loanDate: true,
      returnDate: true,
      user: { select: { id: true, nim: true, name: true } }
    },
    orderBy: { loanDate: 'desc' }
  });
};

module.exports = { 
  getAssets, 
  getAssetById, 
  createAsset, 
  updateAsset, 
  deleteAsset, 
  checkAvailability, 
  getAssetStats,
  getActiveLoans,
  GRADE_PRIORITY 
};
