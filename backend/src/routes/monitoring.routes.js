const express = require('express');
const router = express.Router();
const monitoringController = require('../controllers/monitoring.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/', checkPermission('can_view_reports'), monitoringController.getMonitoringRecords);
router.post('/', checkPermission('can_submit_monitoring'), monitoringController.submitMonitoring);
router.get('/room/:roomId', monitoringController.getMonitoringByRoom);

module.exports = router;
