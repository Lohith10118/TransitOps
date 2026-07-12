const ExpenseService = require('../services/expense.service');
const { sendSuccess } = require('../utils/response');

class ExpenseController {
  constructor() {
    this.expenseService = new ExpenseService();
  }

  create = async (req, res) => {
    const { vehicleId, type, amount, date, description } = req.body;
    const result = await this.expenseService.addExpense({
      vehicleId,
      type,
      amount,
      date,
      description,
    });
    return sendSuccess(res, result, 'Operational expense recorded successfully', 201);
  };

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.vehicleId) {
      filters.vehicle_id = req.query.vehicleId;
    }
    if (req.query.tripId) {
      filters.trip_id = req.query.tripId;
    }
    if (req.query.type) {
      filters.type = req.query.type;
    }
    const result = await this.expenseService.getExpenses(filters);
    return sendSuccess(res, result, 'Operational expenses list retrieved successfully');
  };
}

module.exports = new ExpenseController();
