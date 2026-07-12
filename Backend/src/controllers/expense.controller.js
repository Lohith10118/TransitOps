const ExpenseService = require('../services/expense.service');
const { sendSuccess } = require('../utils/response');

class ExpenseController {
  constructor() {
    this.expenseService = new ExpenseService();
  }

  create = async (req, res) => {
    const result = await this.expenseService.addExpense(req.body);
    return sendSuccess(res, result, 'Operational expense recorded successfully', 201);
  };

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.vehicle_id) {
      filters.vehicle_id = req.query.vehicle_id;
    }
    if (req.query.trip_id) {
      filters.trip_id = req.query.trip_id;
    }
    if (req.query.type) {
      filters.type = req.query.type;
    }
    const result = await this.expenseService.getExpenses(filters);
    return sendSuccess(res, result, 'Operational expenses list retrieved successfully');
  };
}

module.exports = new ExpenseController();
