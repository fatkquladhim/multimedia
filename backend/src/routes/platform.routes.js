const express = require('express');
const router = express.Router();
const platformController = require('../controllers/platform.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/rbac.middleware');

router.get('/', authMiddleware, platformController.getPlatforms);
router.get('/:id', authMiddleware, platformController.getPlatformById);
router.post('/', authMiddleware, isAdmin, platformController.createPlatform);
router.put('/:id', authMiddleware, isAdmin, platformController.updatePlatform);
router.delete('/:id', authMiddleware, isAdmin, platformController.deletePlatform);

module.exports = router;
