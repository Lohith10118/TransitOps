const express = require('express');
const vehicleController = require('../controllers/vehicle.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const {
  createVehicleSchema,
  updateVehicleSchema,
  patchStatusSchema,
} = require('../validators/vehicle.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Define allowed roles for read-only vs modify operations
const ALL_STAFF = ['fleet_manager', 'financial_analyst', 'safety_officer', 'driver'];
const MODIFIERS = ['fleet_manager'];
const STATUS_MODIFIERS = ['fleet_manager', 'safety_officer'];

// GET Available vehicles (specifically placed before /:id parameter matching)
router.get('/available', authenticate, authorizeRoles(...ALL_STAFF), asyncHandler(vehicleController.getAvailable));

// CRUD Endpoints
router.get('/', authenticate, authorizeRoles(...ALL_STAFF), asyncHandler(vehicleController.getAll));
router.get('/:id', authenticate, authorizeRoles(...ALL_STAFF), asyncHandler(vehicleController.getById));
router.post('/', authenticate, authorizeRoles(...MODIFIERS), validate(createVehicleSchema), asyncHandler(vehicleController.create));
router.put('/:id', authenticate, authorizeRoles(...MODIFIERS), validate(updateVehicleSchema), asyncHandler(vehicleController.update));
router.patch('/:id', authenticate, authorizeRoles(...MODIFIERS), validate(updateVehicleSchema), asyncHandler(vehicleController.update));
router.patch('/:id/status', authenticate, authorizeRoles(...STATUS_MODIFIERS), validate(patchStatusSchema), asyncHandler(vehicleController.patchStatus));
router.delete('/:id', authenticate, authorizeRoles(...MODIFIERS), asyncHandler(vehicleController.delete));

module.exports = router;
