const financialService = require('../services/financial.service');
const response = require('../utils/response');

const getFinancialLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { logs, total } = await financialService.getFinancialLogs(page, limit, req.query);
    return response.paginated(res, logs, page, limit, total, 'Financial logs retrieved');
  } catch (error) { next(error); }
};

const createFinancialLog = async (req, res, next) => {
  try {
    const { category, type, amount, description } = req.body;
    if (!category || !type || !amount || !description) {
      return response.error(res, 'category, type, amount, and description are required', 400);
    }
    const log = await financialService.createFinancialLog(req.user.id, req.body);
    return response.success(res, log, 'Financial log created', 201);
  } catch (error) { next(error); }
};

const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const summary = await financialService.getFinancialSummary(startDate, endDate);
    return response.success(res, summary, 'Financial summary retrieved');
  } catch (error) { next(error); }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const breakdown = await financialService.getCategoryBreakdown(startDate, endDate);
    return response.success(res, breakdown, 'Category breakdown retrieved');
  } catch (error) { next(error); }
};

module.exports = { getFinancialLogs, createFinancialLog, getSummary, getCategoryBreakdown };
