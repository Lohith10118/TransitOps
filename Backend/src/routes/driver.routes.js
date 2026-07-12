const express = require('express');
const driverController = require('../controllers/driver.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const {
  createDriverSchema,
  updateDriverSchema,
  patchDriverStatusSchema,
} = require('../validators/driver.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const ALL_STAFF = ['fleet_manager', 'safety_officer', 'financial_analyst'];
const MODIFIERS = ['fleet_manager', 'safety_officer'];
const DISPATCHERS = ['fleet_manager'];

// GET Available drivers for scheduling (placed before /:id param check)
router.get('/available', authenticate, authorizeRoles(...DISPATCHERS), asyncHandler(driverController.getAvailable));

// GET Current driver profile details
router.get('/profile', authenticate, asyncHandler(driverController.getProfile));

// CRUD Endpoints
router.get('/', authenticate, authorizeRoles(...ALL_STAFF), asyncHandler(driverController.getAll));
router.get('/:id', authenticate, authorizeRoles(...ALL_STAFF), asyncHandler(driverController.getById));
router.post('/', authenticate, authorizeRoles(...MODIFIERS), validate(createDriverSchema), asyncHandler(driverController.create));
router.put('/:id', authenticate, authorizeRoles(...MODIFIERS), validate(updateDriverSchema), asyncHandler(driverController.update));
router.patch('/:id', authenticate, authorizeRoles(...MODIFIERS), validate(updateDriverSchema), asyncHandler(driverController.update));
router.patch('/:id/status', authenticate, authorizeRoles(...MODIFIERS), validate(patchDriverStatusSchema), asyncHandler(driverController.patchStatus));
router.delete('/:id', authenticate, authorizeRoles(...MODIFIERS), asyncHandler(driverController.delete));

module.exports = router;
