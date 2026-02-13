const disiplinService = require('../services/disiplin.service');
const response = require('../utils/response');

const getReports = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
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
    const report = await disiplinService.createReport(req.user.id, req.body);
    return response.success(res, report, 'Report created successfully', 201);
  } catch (error) { next(error); }
};

const issueSP = async (req, res, next) => {
  try {
    const { spLevel } = req.body;
    if (spLevel === undefined || spLevel < 0 || spLevel > 3) {
      return response.error(res, 'spLevel must be between 0 and 3', 400);
    }
    const report = await disiplinService.issueSP(req.params.id, spLevel);
    return response.success(res, report, 'SP issued successfully');
  } catch (error) { next(error); }
};

const getSPHistory = async (req, res, next) => {
  try {
    const history = await disiplinService.getSPHistory(req.params.userId);
    return response.success(res, history, 'SP history retrieved');
  } catch (error) { next(error); }
};

module.exports = { getReports, createReport, issueSP, getSPHistory };
