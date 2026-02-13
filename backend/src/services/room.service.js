const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getRooms = async () => {
  return prisma.room.findMany({
    include: {
      kepalaKamar: { select: { id: true, name: true } },
      _count: { select: { members: true } }
    },
    orderBy: { roomName: 'asc' }
  });
};

const getRoomById = async (id) => {
  const room = await prisma.room.findUnique({
    where: { id: parseInt(id) },
    include: {
      kepalaKamar: { select: { id: true, name: true, email: true } },
      members: {
        select: { id: true, name: true, email: true, memberGrade: true }
      },
      _count: { select: { members: true } }
    }
  });
  if (!room) throw new Error('Room not found');
  return room;
};

const createRoom = async (data) => {
  const { roomName, kepalaKamarId } = data;
  const existing = await prisma.room.findUnique({ where: { roomName } });
  if (existing) throw new Error('Room name already exists');
  return prisma.room.create({
    data: { roomName, kepalaKamarId: kepalaKamarId ? parseInt(kepalaKamarId) : null }
  });
};

const updateRoom = async (id, data) => {
  const { roomName, kepalaKamarId } = data;
  const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
  if (!room) throw new Error('Room not found');
  if (roomName && roomName !== room.roomName) {
    const existing = await prisma.room.findUnique({ where: { roomName } });
    if (existing) throw new Error('Room name already exists');
  }
  return prisma.room.update({
    where: { id: parseInt(id) },
    data: {
      roomName: roomName || room.roomName,
      kepalaKamarId: kepalaKamarId !== undefined ? (kepalaKamarId ? parseInt(kepalaKamarId) : null) : room.kepalaKamarId
    }
  });
};

const deleteRoom = async (id) => {
  const room = await prisma.room.findUnique({
    where: { id: parseInt(id) },
    include: { _count: { select: { members: true } } }
  });
  if (!room) throw new Error('Room not found');
  if (room._count.members > 0) throw new Error('Cannot delete room with assigned members');
  await prisma.room.delete({ where: { id: parseInt(id) } });
  return true;
};

const getRoomMembers = async (id) => {
  return prisma.user.findMany({
    where: { kamarId: parseInt(id), isActive: true },
    select: {
      id: true, name: true, email: true, memberGrade: true,
      role: { select: { roleName: true } }
    }
  });
};

module.exports = { getRooms, getRoomById, createRoom, updateRoom, deleteRoom, getRoomMembers };
