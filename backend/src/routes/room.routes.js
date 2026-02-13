const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { isAdmin, checkRole } = require('../middlewares/rbac.middleware');

router.get('/', authMiddleware, roomController.getRooms);
router.get('/:id', authMiddleware, roomController.getRoomById);
router.get('/:id/members', authMiddleware, roomController.getRoomMembers);
router.post('/', authMiddleware, isAdmin, roomController.createRoom);
router.put('/:id', authMiddleware, isAdmin, roomController.updateRoom);
router.delete('/:id', authMiddleware, isAdmin, roomController.deleteRoom);

module.exports = router;
