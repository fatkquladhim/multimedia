const express = require('express');
const router = express.Router();
const permitController = require('../controllers/permit.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

// Anggota can submit their own permits
router.post('/', permitController.submitPermit);

// Bagian Keamanan routes
router.get('/', checkPermission('can_manage_security'), permitController.getPermits);
router.get('/active', checkPermission('can_manage_security'), permitController.getActivePermits);
router.put('/:id/approve', checkPermission('can_manage_security'), permitController.approvePermit);
router.put('/:id/reject', checkPermission('can_manage_security'), permitController.rejectPermit);
router.put('/:id/confirm-return', checkPermission('can_manage_security'), permitController.confirmReturn);

module.exports = router;
