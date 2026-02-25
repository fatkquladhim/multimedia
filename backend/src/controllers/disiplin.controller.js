const disiplinService = require('../services/disiplin.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getReports = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { reports, total } = await disiplinService.getReports(page, limit, req.query);
    return response.paginated(res, reports, page, limit, total, 'Reports retrieved');
  } catch (error) { next(error); }
};

const createReport = async (req, res, next) => {
  try {
    const { userId, violationType, description } = req.body;
    if (!userId || !violationType || !description) {
      return response.error(res, 'userId, violationType, and description are required', 400);
    }
    
    const reportData = {
      ...req.body,
      userId: parseId(userId)
    };
    
    const report = await disiplinService.createReport(req.user.id, reportData);
    return response.success(res, report, 'Report created successfully', 201);
  } catch (error) { next(error); }
};

const issueSP = async (req, res, next) => {
  try {
    const { spLevel } = req.body;
    if (spLevel === undefined || spLevel < 0 || spLevel > 3) {
      return response.error(res, 'spLevel must be between 0 and 3', 400);
    }
    const id = parseId(req.params.id);
    const report = await disiplinService.issueSP(id, parseInt(spLevel, 10));
    return response.success(res, report, 'SP issued successfully');
  } catch (error) { next(error); }
};

const getSPHistory = async (req, res, next) => {
  try {
    const userId = parseId(req.params.userId);
    const history = await disiplinService.getSPHistory(userId);
    return response.success(res, history, 'SP history retrieved');
  } catch (error) { next(error); }
};

const deleteReport = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await disiplinService.deleteReport(id);
    return response.success(res, null, 'Report deleted successfully');
  } catch (error) { next(error); }
};

module.exports = { getReports, createReport, issueSP, getSPHistory, deleteReport };
