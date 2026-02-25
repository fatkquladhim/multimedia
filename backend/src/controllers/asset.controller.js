const assetService = require('../services/asset.service');
const response = require('../utils/response');
const { parseId } = require('../utils/validation');

const getAssets = async (req, res, next) => {
  try {
    const assets = await assetService.getAssets(req.query);
    return response.success(res, assets, 'Assets retrieved');
  } catch (error) { next(error); }
};

const getAssetById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const asset = await assetService.getAssetById(id);
    return response.success(res, asset, 'Asset retrieved');
  } catch (error) { next(error); }
};

const createAsset = async (req, res, next) => {
  try {
    const { assetName, stockTotal, minGradeRequired, isForRental, rentalPrice } = req.body;
    if (!assetName || stockTotal === undefined) {
      return response.error(res, 'assetName and stockTotal are required', 400);
    }
    
    const assetData = {
      assetName,
      stockTotal: Math.max(0, parseInt(stockTotal, 10) || 0),
      minGradeRequired: minGradeRequired || 'E',
      isForRental: isForRental === true,
      rentalPrice: rentalPrice ? Math.max(0, parseFloat(rentalPrice) || 0) : null
    };
    
    const asset = await assetService.createAsset(assetData);
    return response.success(res, asset, 'Asset created', 201);
  } catch (error) { next(error); }
};

const updateAsset = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const updateData = { ...req.body };
    
    // Ensure numeric fields are properly parsed
    if (updateData.stockTotal !== undefined) {
      updateData.stockTotal = Math.max(0, parseInt(updateData.stockTotal, 10) || 0);
    }
    if (updateData.rentalPrice !== undefined) {
      updateData.rentalPrice = Math.max(0, parseFloat(updateData.rentalPrice) || 0);
    }
    
    const asset = await assetService.updateAsset(id, updateData);
    return response.success(res, asset, 'Asset updated');
  } catch (error) { next(error); }
};

const deleteAsset = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await assetService.deleteAsset(id);
    return response.success(res, null, 'Asset deleted');
  } catch (error) { next(error); }
};

const checkAvailability = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const availability = await assetService.checkAvailability(id);
    return response.success(res, availability, 'Availability checked');
  } catch (error) { next(error); }
};

module.exports = { getAssets, getAssetById, createAsset, updateAsset, deleteAsset, checkAvailability };
