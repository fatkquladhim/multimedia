const express = require('express');
const router = express.Router();
const divisionController = require('../controllers/division.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/rbac.middleware');

router.get('/', authMiddleware, divisionController.getDivisions);
router.get('/:id', authMiddleware, divisionController.getDivisionById);
router.post('/', authMiddleware, isAdmin, divisionController.createDivision);
router.put('/:id', authMiddleware, isAdmin, divisionController.updateDivision);
router.delete('/:id', authMiddleware, isAdmin, divisionController.deleteDivision);

module.exports = router;
