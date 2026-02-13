const assetService = require('../services/asset.service');
const response = require('../utils/response');

const getAssets = async (req, res, next) => {
  try {
    const assets = await assetService.getAssets(req.query);
    return response.success(res, assets, 'Assets retrieved');
  } catch (error) { next(error); }
};

const getAssetById = async (req, res, next) => {
  try {
    const asset = await assetService.getAssetById(req.params.id);
    return response.success(res, asset, 'Asset retrieved');
  } catch (error) { next(error); }
};

const createAsset = async (req, res, next) => {
  try {
    const { assetName, stockTotal } = req.body;
    if (!assetName || stockTotal === undefined) {
      return response.error(res, 'assetName and stockTotal are required', 400);
    }
    const asset = await assetService.createAsset(req.body);
    return response.success(res, asset, 'Asset created', 201);
  } catch (error) { next(error); }
};

const updateAsset = async (req, res, next) => {
  try {
    const asset = await assetService.updateAsset(req.params.id, req.body);
    return response.success(res, asset, 'Asset updated');
  } catch (error) { next(error); }
};

const deleteAsset = async (req, res, next) => {
  try {
    await assetService.deleteAsset(req.params.id);
    return response.success(res, null, 'Asset deleted');
  } catch (error) { next(error); }
};

const checkAvailability = async (req, res, next) => {
  try {
    const availability = await assetService.checkAvailability(req.params.id);
    return response.success(res, availability, 'Availability checked');
  } catch (error) { next(error); }
};

module.exports = { getAssets, getAssetById, createAsset, updateAsset, deleteAsset, checkAvailability };
