const express = require('express');
const router = express.Router();
const documentController = require('../controllers/document.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { checkPermission } = require('../middlewares/rbac.middleware');

router.use(authMiddleware);

router.get('/', checkPermission('can_manage_documents'), documentController.getDocuments);
router.get('/next-number', checkPermission('can_manage_documents'), documentController.getNextDocNumber);
router.get('/:id', checkPermission('can_manage_documents'), documentController.getDocumentById);
router.post('/', checkPermission('can_manage_documents'), documentController.createDocument);
router.delete('/:id', checkPermission('can_manage_documents'), documentController.deleteDocument);

module.exports = router;
