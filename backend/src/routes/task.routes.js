const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission, checkRole } = require('../middlewares/rbac.middleware');

// All routes require authentication
router.use(authMiddleware);

// Task CRUD
router.get('/my-tasks', taskController.getMyTasks);
router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTaskById);
router.post('/', checkPermission('can_submit_task'), taskController.submitTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// Approval routes (Ketua only)
router.post('/:id/approve-division', checkPermission('can_approve_task'), taskController.approveByDivision);
router.post('/:id/approve-platform', checkPermission('can_approve_task'), taskController.approveByPlatform);
router.post('/:id/reject', checkPermission('can_approve_task'), taskController.rejectTask);

module.exports = router;
