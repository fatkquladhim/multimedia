const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loan.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/my-loans', loanController.getMyLoans);
router.get('/', loanController.getLoans);
router.post('/', checkPermission('can_request_loan'), loanController.requestLoan);
router.post('/:id/approve', checkPermission('can_approve_loans'), loanController.approveLoan);
router.post('/:id/reject', checkPermission('can_approve_loans'), loanController.rejectLoan);
router.post('/:id/return', checkPermission('can_approve_loans'), loanController.returnAsset);
router.post('/:id/security-approval', checkPermission('can_view_wifi'), loanController.securityApproval);

module.exports = router;
