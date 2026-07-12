const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// All authenticated users can fetch KPIs (each dashboard role gets their own view)
const ALL_ROLES = ['fleet_manager', 'financial_analyst', 'driver', 'safety_officer'];

router.get('/', authenticate, authorizeRoles(...ALL_ROLES), asyncHandler(dashboardController.getKpis));
// Frontend calls /api/dashboard/kpis — add this alias so both paths work
router.get('/kpis', authenticate, authorizeRoles(...ALL_ROLES), asyncHandler(dashboardController.getKpis));

module.exports = router;
