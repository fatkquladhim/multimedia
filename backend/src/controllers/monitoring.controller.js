const monitoringService = require('../services/monitoring.service');
const response = require('../utils/response');

const getMonitoringRecords = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { records, total } = await monitoringService.getMonitoringRecords(page, limit, req.query);
    return response.paginated(res, records, page, limit, total, 'Monitoring records retrieved');
  } catch (error) { next(error); }
};

const submitMonitoring = async (req, res, next) => {
  try {
    const { userId, ngajiStatus, hafalanProgress, behaviorScore, note } = req.body;
    if (!userId) return response.error(res, 'userId is required', 400);
    const record = await monitoringService.submitMonitoring(req.user.id, req.body);
    return response.success(res, record, 'Monitoring submitted successfully', 201);
  } catch (error) { next(error); }
};

const getMonitoringByRoom = async (req, res, next) => {
  try {
    const records = await monitoringService.getMonitoringByRoom(req.params.roomId, req.query.date);
    return response.success(res, records, 'Room monitoring retrieved');
  } catch (error) { next(error); }
};

module.exports = { getMonitoringRecords, submitMonitoring, getMonitoringByRoom };
