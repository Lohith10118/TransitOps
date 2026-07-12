const express = require('express');
const fuelController = require('../controllers/fuel.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { createFuelSchema } = require('../validators/fuel.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const READERS = ['fleet_manager', 'financial_analyst', 'driver'];
const LOGGERS = ['fleet_manager', 'driver'];

router.get('/', authenticate, authorizeRoles(...READERS), asyncHandler(fuelController.getAll));
router.post('/', authenticate, authorizeRoles(...LOGGERS), validate(createFuelSchema), asyncHandler(fuelController.create));

module.exports = router;
