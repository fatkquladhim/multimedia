const permitService = require('../services/permit.service');
const response = require('../utils/response');
const { parseId, parsePagination } = require('../utils/validation');

const getPermits = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query.page, req.query.limit || 20);
    const { userId, status, permitType } = req.query;
    const filters = { 
      userId: userId ? parseId(userId) : undefined, 
      status, 
      permitType 
    };
    const result = await permitService.getPermits(page, limit, filters, req.user);
    return response.success(res, result, 'Permits retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const submitPermit = async (req, res, next) => {
  try {
    const permit = await permitService.submitPermit(req.user.id, req.body);
    return response.success(res, permit, 'Permit submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

const approvePermit = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const permit = await permitService.approvePermit(id, req.user.id);
    return response.success(res, permit, 'Permit approved successfully');
  } catch (error) {
    next(error);
  }
};

const rejectPermit = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { rejectionNote } = req.body;
    const permit = await permitService.rejectPermit(id, req.user.id, rejectionNote);
    return response.success(res, permit, 'Permit rejected successfully');
  } catch (error) {
    next(error);
  }
};

const confirmReturn = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await permitService.confirmReturn(id);
    const message = result.isLate 
      ? 'Return confirmed. Member is LATE. Notification sent to SDM and Kepala Kamar.'
      : 'Return confirmed on time.';
    return response.success(res, result, message);
  } catch (error) {
    next(error);
  }
};

const getActivePermits = async (req, res, next) => {
  try {
    const permits = await permitService.getActivePermits();
    return response.success(res, permits, 'Active permits retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getPermits, submitPermit, approvePermit, rejectPermit, confirmReturn, getActivePermits };
