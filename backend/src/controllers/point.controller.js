const pointService = require('../services/point.service');
const response = require('../utils/response');

const getMyPoints = async (req, res, next) => {
  try {
    const points = await pointService.getUserPoints(req.user.id);
    return response.success(res, points, 'User points retrieved successfully');
  } catch (error) { next(error); }
};

const getPointLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { logs, total } = await pointService.getPointLogs(page, limit, req.query);
    return response.paginated(res, logs, page, limit, total, 'Point logs retrieved successfully');
  } catch (error) { next(error); }
};

const adjustPoints = async (req, res, next) => {
  try {
    const { userId, amount, reason } = req.body;
    if (!userId || !amount || !reason) {
      return response.error(res, 'userId, amount, and reason are required', 400);
    }
    const log = await pointService.adjustPoints(userId, amount, reason, req.user.id);
    return response.success(res, log, 'Points adjusted successfully');
  } catch (error) { next(error); }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await pointService.getLeaderboard(limit);
    return response.success(res, leaderboard, 'Leaderboard retrieved successfully');
  } catch (error) { next(error); }
};

module.exports = { getMyPoints, getPointLogs, adjustPoints, getLeaderboard };
