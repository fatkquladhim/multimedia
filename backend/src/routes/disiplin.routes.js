const express = require('express');
const router = express.Router();
const disiplinController = require('../controllers/disiplin.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission, isOwnerOrAdmin } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/', checkPermission('can_view_reports'), disiplinController.getReports);
router.post('/', checkPermission('can_report_disiplin'), disiplinController.createReport);
router.post('/:id/issue-sp', checkPermission('can_issue_sp'), disiplinController.issueSP);
router.get('/sp-history/:userId', isOwnerOrAdmin('userId'), disiplinController.getSPHistory);
router.delete('/:id', checkPermission('can_manage_users'), disiplinController.deleteReport);

module.exports = router;
