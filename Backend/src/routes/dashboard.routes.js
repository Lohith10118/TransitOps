const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'financial_analyst'];

router.get('/kpis', authenticate, authorizeRoles(...STAFF), asyncHandler(dashboardController.getKpis));

module.exports = router;
