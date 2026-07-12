const express = require('express');
const tripController = require('../controllers/trip.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { createTripSchema, completeTripSchema } = require('../validators/trip.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'];
const MODIFIERS = ['fleet_manager'];
const COMPLETIONS = ['fleet_manager', 'driver'];

router.get('/', authenticate, authorizeRoles(...STAFF), asyncHandler(tripController.getAll));
router.get('/:id', authenticate, authorizeRoles(...STAFF), asyncHandler(tripController.getById));
router.post('/', authenticate, authorizeRoles(...MODIFIERS), validate(createTripSchema), asyncHandler(tripController.create));
router.post('/:id/dispatch', authenticate, authorizeRoles(...MODIFIERS), asyncHandler(tripController.dispatch));
router.post('/:id/complete', authenticate, authorizeRoles(...COMPLETIONS), validate(completeTripSchema), asyncHandler(tripController.complete));
router.post('/:id/cancel', authenticate, authorizeRoles(...MODIFIERS), asyncHandler(tripController.cancel));

module.exports = router;
