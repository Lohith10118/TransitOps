const FuelRepository = require('../repositories/fuel.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const DriverRepository = require('../repositories/driver.repository');
const ExpenseRepository = require('../repositories/expense.repository');
const { getClient } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const { mapFuelLog } = require('../utils/mappers');
const { logger } = require('../config/logger');

class FuelService {
  /**
   * Log a new fuel purchase and update vehicle odometer
   */
  async addFuelLog(data) {
    const vehicleId = data.vehicleId || data.vehicle_id;
    const driverIdInput = data.driverId || data.driver_id || null;
    const tripIdInput = data.tripId || data.trip_id || null;
    const liters = data.liters !== undefined ? data.liters : data.fuel_quantity_liters;
    const cost = data.cost;
    const date = data.date || data.fuel_date;
    const odometerReadingInput = data.odometerReading !== undefined ? data.odometerReading : data.odometer_reading;

    const client = await getClient();
    try {
      await client.query('BEGIN');

      const vehicleRepo = new VehicleRepository(client);
      const fuelRepo = new FuelRepository(client);
      const expenseRepo = new ExpenseRepository(client);
      const driverRepo = new DriverRepository(client);

      // 1. Verify vehicle details
      const vehicle = await vehicleRepo.findById(vehicleId);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      // 2. Resolve driver ID from user profile if not directly provided
      let driverId = driverIdInput;
      if (!driverId && data.userRole === 'driver' && data.userId) {
        const driver = await driverRepo.findByUserId(data.userId);
        if (driver) {
          driverId = driver.id;
        }
      }

      // 3. Fallback: use vehicle's current odometer reading if not provided
      const resolvedOdometer = odometerReadingInput !== undefined 
        ? Number(odometerReadingInput) 
        : Number(vehicle.odometer_km);

      // Business Rule: Odometer reading cannot decrease
      if (resolvedOdometer < Number(vehicle.odometer_km)) {
        throw new BadRequestError(
          `Odometer reading cannot decrease. Vehicle mileage is currently ${vehicle.odometer_km} km. Provided: ${resolvedOdometer} km.`
        );
      }

      // 4. Insert fuel log record
      const fuelLog = await fuelRepo.create({
        vehicle_id: vehicleId,
        driver_id: driverId,
        trip_id: tripIdInput,
        fuel_quantity_liters: liters,
        cost: cost,
        fuel_date: date || new Date(),
        odometer_reading: resolvedOdometer,
      });

      // 5. Update vehicle odometer reading
      await vehicleRepo.update(vehicleId, { odometer_km: resolvedOdometer });

      // 6. Inject a matching Fuel operational expense
      await expenseRepo.create({
        vehicle_id: vehicleId,
        trip_id: tripIdInput,
        type: 'Fuel',
        amount: cost,
        description: `Fuel purchase: ${liters} liters`,
        expense_date: date || new Date(),
      });

      await client.query('COMMIT');
      logger.info({ fuelLogId: fuelLog.id, vehicleId }, 'Fuel log registered and odometer updated');

      return mapFuelLog(fuelLog);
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
    const rows = await fuelRepo.findAll(filters);
    return rows.map(mapFuelLog);
  }
}

module.exports = FuelService;
