const express = require('express');
const router = express.Router();
const pointController = require('../controllers/point.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/my-points', pointController.getMyPoints);
router.get('/logs', checkPermission('can_view_reports'), pointController.getPointLogs);
router.post('/adjust', checkPermission('can_manage_grade'), pointController.adjustPoints);
router.get('/leaderboard', pointController.getLeaderboard);

module.exports = router;
