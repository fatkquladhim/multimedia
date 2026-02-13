const roomService = require('../services/room.service');
const response = require('../utils/response');

const getRooms = async (req, res, next) => {
  try {
    const rooms = await roomService.getRooms();
    return response.success(res, rooms, 'Rooms retrieved successfully');
  } catch (error) { next(error); }
};

const getRoomById = async (req, res, next) => {
  try {
    const room = await roomService.getRoomById(req.params.id);
    return response.success(res, room, 'Room retrieved successfully');
  } catch (error) { next(error); }
};

const createRoom = async (req, res, next) => {
  try {
    const { roomName, kepalaKamarId } = req.body;
    if (!roomName) return response.error(res, 'Room name is required', 400);
    const room = await roomService.createRoom({ roomName, kepalaKamarId });
    return response.success(res, room, 'Room created successfully', 201);
  } catch (error) { next(error); }
};

const updateRoom = async (req, res, next) => {
  try {
    const room = await roomService.updateRoom(req.params.id, req.body);
    return response.success(res, room, 'Room updated successfully');
  } catch (error) { next(error); }
};

const deleteRoom = async (req, res, next) => {
  try {
    await roomService.deleteRoom(req.params.id);
    return response.success(res, null, 'Room deleted successfully');
  } catch (error) { next(error); }
};

const getRoomMembers = async (req, res, next) => {
  try {
    const members = await roomService.getRoomMembers(req.params.id);
    return response.success(res, members, 'Room members retrieved successfully');
  } catch (error) { next(error); }
};

module.exports = { getRooms, getRoomById, createRoom, updateRoom, deleteRoom, getRoomMembers };
