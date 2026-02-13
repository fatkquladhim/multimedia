const dashboardService = require('../services/dashboard.service');
const response = require('../utils/response');

const getDashboard = async (req, res) => {
  try {
    const data = await dashboardService.getDashboard(req.user);
    return response.success(res, data, 'Dashboard data retrieved successfully');
  } catch (error) {
    return response.error(res, error.message);
  }
};

module.exports = { getDashboard };
