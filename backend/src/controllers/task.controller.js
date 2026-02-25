const taskService = require('../services/task.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getMyTasks = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const { tasks, total } = await taskService.getTasks(page, limit, { userId: req.user.id }, req.user);
    return response.paginated(res, tasks, page, limit, total, 'My tasks retrieved successfully');
  } catch (error) { next(error); }
};

const getTasks = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const filters = {
      userId: req.query.userId ? parseId(req.query.userId) : undefined,
      divisionId: req.query.divisionId ? parseId(req.query.divisionId) : undefined,
      platformId: req.query.platformId ? parseId(req.query.platformId) : undefined,
      status: req.query.status
    };
    const { tasks, total } = await taskService.getTasks(page, limit, filters, req.user);
    return response.paginated(res, tasks, page, limit, total, 'Tasks retrieved successfully');
  } catch (error) { next(error); }
};

const getTaskById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const task = await taskService.getTaskById(id, req.user);
    return response.success(res, task, 'Task retrieved successfully');
  } catch (error) { next(error); }
};

const submitTask = async (req, res, next) => {
  try {
    const { title, description, fileUrl, divisionId, platformId } = req.body;
    if (!title) return response.error(res, 'Title is required', 400);
    
    const taskData = { title, description, fileUrl };
    if (divisionId) taskData.divisionId = parseId(divisionId);
    if (platformId) taskData.platformId = parseId(platformId);
    
    const task = await taskService.submitTask(req.user.id, taskData);
    return response.success(res, task, 'Task submitted successfully', 201);
  } catch (error) { next(error); }
};

const updateTask = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const task = await taskService.updateTask(id, req.user.id, req.body);
    return response.success(res, task, 'Task updated successfully');
  } catch (error) { next(error); }
};

const deleteTask = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await taskService.deleteTask(id, req.user.id);
    return response.success(res, null, 'Task deleted successfully');
  } catch (error) { next(error); }
};

const approveByDivision = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const task = await taskService.approveByDivision(id, req.user.id);
    return response.success(res, task, 'Task approved by division');
  } catch (error) { next(error); }
};

const approveByPlatform = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { pointsEarned } = req.body;
    const points = pointsEarned !== undefined ? Math.max(0, parseInt(pointsEarned, 10) || 0) : 10;
    const task = await taskService.approveByPlatform(id, req.user.id, points);
    return response.success(res, task, 'Task approved by platform');
  } catch (error) { next(error); }
};

const rejectTask = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { rejectionNote } = req.body;
    if (!rejectionNote) return response.error(res, 'Rejection note is required', 400);
    const task = await taskService.rejectTask(id, req.user.id, rejectionNote);
    return response.success(res, task, 'Task rejected');
  } catch (error) { next(error); }
};

module.exports = {
  getMyTasks, getTasks, getTaskById, submitTask, updateTask, deleteTask,
  approveByDivision, approveByPlatform, rejectTask
};
