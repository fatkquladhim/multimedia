const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

// SDM Reports
router.get('/sdm/pdf', checkPermission('can_manage_sdm'), reportController.exportSDMPDF);
router.get('/sdm/excel', checkPermission('can_manage_sdm'), reportController.exportSDMExcel);

// Financial Reports (Bendahara)
router.get('/financial/pdf', checkPermission('can_manage_finance'), reportController.exportFinancialPDF);
router.get('/financial/excel', checkPermission('can_manage_finance'), reportController.exportFinancialExcel);

// Task Reports
router.get('/tasks/excel', checkPermission('can_approve_task'), reportController.exportTaskExcel);

module.exports = router;
