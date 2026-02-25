const roomService = require('../services/room.service');
const response = require('../utils/response');
const { parseId } = require('../utils/validation');

const getRooms = async (req, res, next) => {
  try {
    const rooms = await roomService.getRooms();
    return response.success(res, rooms, 'Rooms retrieved successfully');
  } catch (error) { next(error); }
};

const getRoomById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const room = await roomService.getRoomById(id);
    return response.success(res, room, 'Room retrieved successfully');
  } catch (error) { next(error); }
};

const createRoom = async (req, res, next) => {
  try {
    const { roomName, kepalaKamarId } = req.body;
    if (!roomName) return response.error(res, 'Room name is required', 400);
    
    const roomData = { roomName };
    if (kepalaKamarId) roomData.kepalaKamarId = parseId(kepalaKamarId);
    
    const room = await roomService.createRoom(roomData);
    return response.success(res, room, 'Room created successfully', 201);
  } catch (error) { next(error); }
};

const updateRoom = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const updateData = { ...req.body };
    
    if (updateData.kepalaKamarId !== undefined) {
      updateData.kepalaKamarId = updateData.kepalaKamarId ? parseId(updateData.kepalaKamarId) : null;
    }
    
    const room = await roomService.updateRoom(id, updateData);
    return response.success(res, room, 'Room updated successfully');
  } catch (error) { next(error); }
};

const deleteRoom = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await roomService.deleteRoom(id);
    return response.success(res, null, 'Room deleted successfully');
  } catch (error) { next(error); }
};

const getRoomMembers = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const members = await roomService.getRoomMembers(id);
    return response.success(res, members, 'Room members retrieved successfully');
  } catch (error) { next(error); }
};

module.exports = { getRooms, getRoomById, createRoom, updateRoom, deleteRoom, getRoomMembers };
