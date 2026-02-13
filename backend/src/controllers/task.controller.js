const taskService = require('../services/task.service');
const response = require('../utils/response');

const getMyTasks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { tasks, total } = await taskService.getTasks(page, limit, { userId: req.user.id }, req.user);
    return response.paginated(res, tasks, page, limit, total, 'My tasks retrieved successfully');
  } catch (error) { next(error); }
};

const getTasks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {
      userId: req.query.userId,
      divisionId: req.query.divisionId,
      platformId: req.query.platformId,
      status: req.query.status
    };
    const { tasks, total } = await taskService.getTasks(page, limit, filters, req.user);
    return response.paginated(res, tasks, page, limit, total, 'Tasks retrieved successfully');
  } catch (error) { next(error); }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user);
    return response.success(res, task, 'Task retrieved successfully');
  } catch (error) { next(error); }
};

const submitTask = async (req, res, next) => {
  try {
    const { title, description, fileUrl, divisionId, platformId } = req.body;
    if (!title) return response.error(res, 'Title is required', 400);
    const task = await taskService.submitTask(req.user.id, { title, description, fileUrl, divisionId, platformId });
    return response.success(res, task, 'Task submitted successfully', 201);
  } catch (error) { next(error); }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.user.id, req.body);
    return response.success(res, task, 'Task updated successfully');
  } catch (error) { next(error); }
};

const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user.id);
    return response.success(res, null, 'Task deleted successfully');
  } catch (error) { next(error); }
};

const approveByDivision = async (req, res, next) => {
  try {
    const task = await taskService.approveByDivision(req.params.id, req.user.id);
    return response.success(res, task, 'Task approved by division');
  } catch (error) { next(error); }
};

const approveByPlatform = async (req, res, next) => {
  try {
    const { pointsEarned } = req.body;
    const task = await taskService.approveByPlatform(req.params.id, req.user.id, pointsEarned || 10);
    return response.success(res, task, 'Task approved by platform');
  } catch (error) { next(error); }
};

const rejectTask = async (req, res, next) => {
  try {
    const { rejectionNote } = req.body;
    if (!rejectionNote) return response.error(res, 'Rejection note is required', 400);
    const task = await taskService.rejectTask(req.params.id, req.user.id, rejectionNote);
    return response.success(res, task, 'Task rejected');
  } catch (error) { next(error); }
};

module.exports = {
  getMyTasks, getTasks, getTaskById, submitTask, updateTask, deleteTask,
  approveByDivision, approveByPlatform, rejectTask
};
