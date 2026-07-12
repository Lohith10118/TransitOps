const express = require('express');
const analyticsController = require('../controllers/analytics.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'financial_analyst'];

router.get('/fuel-efficiency', authenticate, authorizeRoles(...STAFF), asyncHandler(analyticsController.getFuelEfficiency));
router.get('/operational-costs', authenticate, authorizeRoles(...STAFF), asyncHandler(analyticsController.getOperationalCosts));
router.get('/roi', authenticate, authorizeRoles(...STAFF), asyncHandler(analyticsController.getVehicleRoi));
router.get('/export-csv', authenticate, authorizeRoles(...STAFF), asyncHandler(analyticsController.exportCsv));

module.exports = router;
