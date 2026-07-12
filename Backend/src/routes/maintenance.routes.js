const express = require('express');
const maintenanceController = require('../controllers/maintenance.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { createMaintenanceSchema } = require('../validators/maintenance.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'safety_officer', 'financial_analyst'];
const MODIFIERS = ['fleet_manager'];

router.get('/', authenticate, authorizeRoles(...STAFF), asyncHandler(maintenanceController.getAll));
router.get('/:id', authenticate, authorizeRoles(...STAFF), asyncHandler(maintenanceController.getById));
router.post('/', authenticate, authorizeRoles(...MODIFIERS), validate(createMaintenanceSchema), asyncHandler(maintenanceController.create));
router.post('/:id/close', authenticate, authorizeRoles(...MODIFIERS), asyncHandler(maintenanceController.close));

module.exports = router;
