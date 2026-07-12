const ExpenseRepository = require('../repositories/expense.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const { NotFoundError } = require('../utils/AppError');
const { mapExpense } = require('../utils/mappers');
const { logger } = require('../config/logger');

class ExpenseService {
  constructor() {
    this.expenseRepository = new ExpenseRepository();
  }

  /**
   * Log an operational expense
   */
  async addExpense(data) {
    const vehicleId = data.vehicleId || data.vehicle_id || null;
    const tripId = data.tripId || data.trip_id || null;
    const maintenanceLogId = data.maintenanceLogId || data.maintenance_log_id || null;
    const type = data.type;
    const amount = data.amount;
    const description = data.description || '';
    const date = data.date || data.expense_date;

    if (vehicleId) {
      const vehicleRepo = new VehicleRepository();
      const vehicle = await vehicleRepo.findById(vehicleId);
      if (!vehicle) {
        throw new NotFoundError('Referenced vehicle record not found');
      }
    }

    const expense = await this.expenseRepository.create({
      vehicle_id: vehicleId,
      trip_id: tripId,
      maintenance_log_id: maintenanceLogId,
      type,
      amount,
      description,
      expense_date: date || new Date(),
    });

    logger.info({ expenseId: expense.id, type, amount }, 'Operational expense logged');
    return mapExpense(expense);
  }

  /**
   * Fetch operational expenses with filter options
   */
  async getExpenses(filters) {
    const rows = await this.expenseRepository.findAll(filters);
    return rows.map(mapExpense);
  }
}

module.exports = ExpenseService;
