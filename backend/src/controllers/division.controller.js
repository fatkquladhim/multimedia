const divisionService = require('../services/division.service');
const response = require('../utils/response');
const { parseId } = require('../utils/validation');

const getDivisions = async (req, res, next) => {
  try {
    const divisions = await divisionService.getDivisions();
    return response.success(res, divisions, 'Divisions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getDivisionById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const division = await divisionService.getDivisionById(id);
    return response.success(res, division, 'Division retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const createDivision = async (req, res, next) => {
  try {
    const { divisionName, isCyber } = req.body;
    if (!divisionName) {
      return response.error(res, 'Division name is required', 400);
    }
    const division = await divisionService.createDivision({ 
      divisionName, 
      isCyber: isCyber === true 
    });
    return response.success(res, division, 'Division created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateDivision = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const division = await divisionService.updateDivision(id, req.body);
    return response.success(res, division, 'Division updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteDivision = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await divisionService.deleteDivision(id);
    return response.success(res, null, 'Division deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getDivisions, getDivisionById, createDivision, updateDivision, deleteDivision };
