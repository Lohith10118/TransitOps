const MaintenanceRepository = require('../repositories/maintenance.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const ExpenseRepository = require('../repositories/expense.repository');
const { getClient } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class MaintenanceService {
  /**
   * Start vehicle maintenance operations
   * Enforces that vehicle status becomes 'In Shop' and it is not currently On Trip
   * Wrap operations in database transaction blocks
   */
  async startMaintenance({ vehicle_id, description }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const vehicleRepo = new VehicleRepository(client);
      const maintenanceRepo = new MaintenanceRepository(client);

      // 1. Lock vehicle and verify eligibility
      const vehicle = await vehicleRepo.findById(vehicle_id);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      if (vehicle.status === 'On Trip') {
        throw new BadRequestError('Cannot start maintenance. Vehicle is currently dispatched on a active trip.');
      }

      if (vehicle.status === 'Retired') {
        throw new BadRequestError('Cannot start maintenance. Vehicle has been retired.');
      }

      // Check if there is already an active maintenance log
      const activeLog = await maintenanceRepo.findActiveByVehicleId(vehicle_id);
      if (activeLog) {
        throw new BadRequestError('Vehicle is already undergoing active maintenance.');
      }

      // 2. Insert maintenance record
      const maintenanceLog = await maintenanceRepo.create({ vehicle_id, description });

      // 3. Alter vehicle status to In Shop
      await vehicleRepo.update(vehicle_id, { status: 'In Shop' });

      await client.query('COMMIT');
      logger.info({ vehicle_id, maintenanceLogId: maintenanceLog.id }, 'Vehicle checked into shop for maintenance');

      return maintenanceLog;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Conclude maintenance logs and restore vehicles to service pool
   */
  async completeMaintenance(id, { cost }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const vehicleRepo = new VehicleRepository(client);
      const maintenanceRepo = new MaintenanceRepository(client);
      const expenseRepo = new ExpenseRepository(client);

      // 1. Load log details
      const log = await maintenanceRepo.findById(id);
      if (!log) {
        throw new NotFoundError('Maintenance log record not found');
      }

      if (log.status === 'Closed') {
        throw new BadRequestError('This maintenance log is already completed and closed.');
      }

      // 2. Close maintenance log
      const updatedLog = await maintenanceRepo.update(id, {
        status: 'Closed',
        cost: cost,
        completed_at: new Date(),
      });

      // 3. Load vehicle details and resolve status
      const vehicle = await vehicleRepo.findById(log.vehicle_id);
      if (vehicle) {
        // Enforce: only restore status if vehicle is not retired
        if (vehicle.status !== 'Retired') {
          await vehicleRepo.update(log.vehicle_id, { status: 'Available' });
        }
      }

      // 4. Automatically inject a linked maintenance expense row
      if (cost > 0) {
        await expenseRepo.create({
          vehicle_id: log.vehicle_id,
          maintenance_log_id: log.id,
          type: 'Maintenance',
          amount: cost,
          description: `Linked cost from Maintenance log: ${log.description}`,
          expense_date: new Date(),
        });
      }

      await client.query('COMMIT');
      logger.info({ maintenanceLogId: id, cost }, 'Maintenance log closed and cost recorded');

      return updatedLog;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get maintenance logs history
   */
  async getMaintenanceHistory(filters) {
    return await new MaintenanceRepository().findAll(filters);
  }
}

module.exports = MaintenanceService;
