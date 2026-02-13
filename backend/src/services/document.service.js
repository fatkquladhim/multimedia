const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getDocuments = async (page = 1, limit = 20, filters = {}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (filters.type) where.type = filters.type;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { docNumber: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      skip,
      take: limit,
      include: {
        creator: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.document.count({ where })
  ]);

  return { documents, total };
};

const getDocumentById = async (id) => {
  const doc = await prisma.document.findUnique({
    where: { id: parseInt(id) },
    include: { creator: { select: { id: true, name: true } } }
  });
  if (!doc) throw new Error('Document not found');
  return doc;
};

const createDocument = async (userId, data) => {
  const { title, type, fileUrl } = data;

  // Auto-generate docNumber
  const docNumber = await getNextDocNumber(type);

  return prisma.document.create({
    data: {
      docNumber,
      title,
      type,
      fileUrl,
      createdBy: userId
    }
  });
};

const deleteDocument = async (id) => {
  const doc = await prisma.document.findUnique({ where: { id: parseInt(id) } });
  if (!doc) throw new Error('Document not found');
  
  await prisma.document.delete({ where: { id: parseInt(id) } });
  return true;
};

const getNextDocNumber = async (type) => {
  const prefix = type === 'surat_masuk' ? 'SM' : type === 'surat_keluar' ? 'SK' : 'NTN';
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  
  const lastDoc = await prisma.document.findFirst({
    where: { type, docNumber: { startsWith: `${prefix}/${year}/${month}` } },
    orderBy: { docNumber: 'desc' }
  });

  let nextNum = 1;
  if (lastDoc) {
    const parts = lastDoc.docNumber.split('/');
    nextNum = parseInt(parts[3]) + 1;
  }

  return `${prefix}/${year}/${month}/${String(nextNum).padStart(3, '0')}`;
};

module.exports = { getDocuments, getDocumentById, createDocument, deleteDocument, getNextDocNumber };
