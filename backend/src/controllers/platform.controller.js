const platformService = require('../services/platform.service');
const response = require('../utils/response');
const { parseId } = require('../utils/validation');

const getPlatforms = async (req, res, next) => {
  try {
    const platforms = await platformService.getPlatforms();
    return response.success(res, platforms, 'Platforms retrieved successfully');
  } catch (error) { next(error); }
};

const getPlatformById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const platform = await platformService.getPlatformById(id);
    return response.success(res, platform, 'Platform retrieved successfully');
  } catch (error) { next(error); }
};

const createPlatform = async (req, res, next) => {
  try {
    const { platformName } = req.body;
    if (!platformName) return response.error(res, 'Platform name is required', 400);
    const platform = await platformService.createPlatform({ platformName });
    return response.success(res, platform, 'Platform created successfully', 201);
  } catch (error) { next(error); }
};

const updatePlatform = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const platform = await platformService.updatePlatform(id, req.body);
    return response.success(res, platform, 'Platform updated successfully');
  } catch (error) { next(error); }
};

const deletePlatform = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await platformService.deletePlatform(id);
    return response.success(res, null, 'Platform deleted successfully');
  } catch (error) { next(error); }
};

module.exports = { getPlatforms, getPlatformById, createPlatform, updatePlatform, deletePlatform };
