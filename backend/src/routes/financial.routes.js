const express = require('express');
const router = express.Router();
const financialController = require('../controllers/financial.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/', checkPermission('can_manage_financial'), financialController.getFinancialLogs);
router.post('/', checkPermission('can_manage_financial'), financialController.createFinancialLog);
router.get('/summary', checkPermission('can_manage_financial'), financialController.getSummary);
router.get('/breakdown', checkPermission('can_manage_financial'), financialController.getCategoryBreakdown);

module.exports = router;
