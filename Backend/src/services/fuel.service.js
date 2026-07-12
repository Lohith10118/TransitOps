const FuelRepository = require('../repositories/fuel.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const ExpenseRepository = require('../repositories/expense.repository');
const { getClient } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class FuelService {
  /**
   * Log a new fuel purchase and update vehicle odometer
   * Wrap operations in database transaction blocks
   */
  async addFuelLog(data) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const vehicleRepo = new VehicleRepository(client);
      const fuelRepo = new FuelRepository(client);
      const expenseRepo = new ExpenseRepository(client);

      // 1. Verify vehicle details
      const vehicle = await vehicleRepo.findById(data.vehicle_id);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      // Business Rule: Odometer reading cannot decrease
      if (data.odometer_reading < Number(vehicle.odometer_km)) {
        throw new BadRequestError(
          `Odometer reading cannot decrease. Vehicle mileage is currently ${vehicle.odometer_km} km.`
        );
      }

      // 2. Insert fuel log record
      const fuelLog = await fuelRepo.create(data);

      // 3. Update vehicle odometer reading
      await vehicleRepo.update(data.vehicle_id, { odometer_km: data.odometer_reading });

      // 4. Inject a matching Fuel operational expense
      await expenseRepo.create({
        vehicle_id: data.vehicle_id,
        trip_id: data.trip_id || null,
        type: 'Fuel',
        amount: data.cost,
        description: `Auto-generated fuel expense: Liters logged: ${data.fuel_quantity_liters}`,
        expense_date: data.fuel_date || new Date(),
      });

      await client.query('COMMIT');
      logger.info({ fuelLogId: fuelLog.id, vehicleId: data.vehicle_id }, 'Fuel log registered and odometer updated');

      return fuelLog;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Fetch historical fuel logs
   */
  async getFuelLogs(filters) {
    const fuelRepo = new FuelRepository();
    return await fuelRepo.findAll(filters);
  }
}

module.exports = FuelService;
