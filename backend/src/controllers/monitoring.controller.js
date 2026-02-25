const monitoringService = require('../services/monitoring.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getMonitoringRecords = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { records, total } = await monitoringService.getMonitoringRecords(page, limit, req.query);
    return response.paginated(res, records, page, limit, total, 'Monitoring records retrieved');
  } catch (error) { next(error); }
};

const submitMonitoring = async (req, res, next) => {
  try {
    const { userId, ngajiStatus, hafalanProgress, behaviorScore, note } = req.body;
    if (!userId) return response.error(res, 'userId is required', 400);
    
    const monitoringData = {
      userId: parseId(userId),
      ngajiStatus,
      hafalanProgress: hafalanProgress ? parseInt(hafalanProgress, 10) : undefined,
      behaviorScore: behaviorScore ? parseInt(behaviorScore, 10) : undefined,
      note
    };
    
    const record = await monitoringService.submitMonitoring(req.user.id, monitoringData);
    return response.success(res, record, 'Monitoring submitted successfully', 201);
  } catch (error) { next(error); }
};

const getMonitoringByRoom = async (req, res, next) => {
  try {
    const roomId = parseId(req.params.roomId);
    const records = await monitoringService.getMonitoringByRoom(roomId, req.query.date);
    return response.success(res, records, 'Room monitoring retrieved');
  } catch (error) { next(error); }
};

module.exports = { getMonitoringRecords, submitMonitoring, getMonitoringByRoom };
