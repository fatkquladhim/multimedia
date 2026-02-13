const express = require('express');
const router = express.Router();
const assetController = require('../controllers/asset.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/', assetController.getAssets);
router.get('/:id', assetController.getAssetById);
router.get('/:id/availability', assetController.checkAvailability);
router.post('/', checkPermission('can_manage_assets'), assetController.createAsset);
router.put('/:id', checkPermission('can_manage_assets'), assetController.updateAsset);
router.delete('/:id', checkPermission('can_manage_assets'), assetController.deleteAsset);

module.exports = router;
