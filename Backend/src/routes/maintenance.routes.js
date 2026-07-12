const express = require('express');
const maintenanceController = require('../controllers/maintenance.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const {
  createMaintenanceSchema,
  completeMaintenanceSchema,
} = require('../validators/maintenance.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'safety_officer', 'financial_analyst'];
const MODIFIERS = ['fleet_manager', 'safety_officer'];

router.get('/', authenticate, authorizeRoles(...STAFF), asyncHandler(maintenanceController.getHistory));
router.post('/', authenticate, authorizeRoles(...MODIFIERS), validate(createMaintenanceSchema), asyncHandler(maintenanceController.start));
router.post('/:id/complete', authenticate, authorizeRoles(...MODIFIERS), validate(completeMaintenanceSchema), asyncHandler(maintenanceController.complete));

module.exports = router;
