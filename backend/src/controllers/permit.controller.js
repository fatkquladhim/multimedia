const permitService = require('../services/permit.service');
const response = require('../utils/response');

const getPermits = async (req, res) => {
  try {
    const { page, limit, userId, status, permitType } = req.query;
    const filters = { userId, status, permitType };
    const result = await permitService.getPermits(
      parseInt(page) || 1,
      parseInt(limit) || 20,
      filters,
      req.user
    );
    return response.success(res, result, 'Permits retrieved successfully');
  } catch (error) {
    return response.error(res, error.message);
  }
};

const submitPermit = async (req, res) => {
  try {
    const permit = await permitService.submitPermit(req.user.id, req.body);
    return response.success(res, permit, 'Permit submitted successfully', 201);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const approvePermit = async (req, res) => {
  try {
    const permit = await permitService.approvePermit(req.params.id, req.user.id);
    return response.success(res, permit, 'Permit approved successfully');
  } catch (error) {
    return response.error(res, error.message);
  }
};

const rejectPermit = async (req, res) => {
  try {
    const { rejectionNote } = req.body;
    const permit = await permitService.rejectPermit(req.params.id, req.user.id, rejectionNote);
    return response.success(res, permit, 'Permit rejected successfully');
  } catch (error) {
    return response.error(res, error.message);
  }
};

const confirmReturn = async (req, res) => {
  try {
    const result = await permitService.confirmReturn(req.params.id);
    const message = result.isLate 
      ? 'Return confirmed. Member is LATE. Notification sent to SDM and Kepala Kamar.'
      : 'Return confirmed on time.';
    return response.success(res, result, message);
  } catch (error) {
    return response.error(res, error.message);
  }
};

const getActivePermits = async (req, res) => {
  try {
    const permits = await permitService.getActivePermits();
    return response.success(res, permits, 'Active permits retrieved successfully');
  } catch (error) {
    return response.error(res, error.message);
  }
};

module.exports = { getPermits, submitPermit, approvePermit, rejectPermit, confirmReturn, getActivePermits };
