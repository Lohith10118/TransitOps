const ExpenseRepository = require('../repositories/expense.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const { NotFoundError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class ExpenseService {
  constructor() {
    this.expenseRepository = new ExpenseRepository();
  }

  /**
   * Log an operational expense (e.g. tolls, parking, other)
   */
  async addExpense(data) {
    // If vehicle is specified, verify existence (optional safety check)
    if (data.vehicle_id) {
      const vehicleRepo = new VehicleRepository();
      const vehicle = await vehicleRepo.findById(data.vehicle_id);
      if (!vehicle) {
        throw new NotFoundError('Referenced vehicle record not found');
      }
    }

    const expense = await this.expenseRepository.create(data);
    logger.info({ expenseId: expense.id, type: expense.type, amount: expense.amount }, 'Operational expense logged');
    return expense;
  }

  /**
   * Fetch operational expenses with filter options
   */
  async getExpenses(filters) {
    return await this.expenseRepository.findAll(filters);
  }
}

module.exports = ExpenseService;
