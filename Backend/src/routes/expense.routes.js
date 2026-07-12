const express = require('express');
const expenseController = require('../controllers/expense.controller');
const { validate } = require('../middlewares/validate');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { createExpenseSchema } = require('../validators/expense.validator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const STAFF = ['fleet_manager', 'financial_analyst'];

router.get('/', authenticate, authorizeRoles(...STAFF), asyncHandler(expenseController.getAll));
router.post('/', authenticate, authorizeRoles(...STAFF), validate(createExpenseSchema), asyncHandler(expenseController.create));

module.exports = router;
