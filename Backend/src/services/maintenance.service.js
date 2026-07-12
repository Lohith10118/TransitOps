const MaintenanceRepository = require('../repositories/maintenance.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const ExpenseRepository = require('../repositories/expense.repository');
const { getClient } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const { mapMaintenance } = require('../utils/mappers');
const { logger } = require('../config/logger');

class MaintenanceService {
  /**
   * Log a new maintenance record (automatically sets vehicle to In Shop)
   */
  async createMaintenance(data) {
    const vehicleId = data.vehicleId || data.vehicle_id;
    const type = data.type || data.description || 'General Maintenance';
    const notes = data.notes || data.description || '';
    const cost = data.cost || 0;

    const client = await getClient();
    try {
      await client.query('BEGIN');

      const vehicleRepo = new VehicleRepository(client);
      const maintRepo = new MaintenanceRepository(client);

      // 1. Fetch vehicle and lock
      const vehicle = await vehicleRepo.findById(vehicleId);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      // Business Rule: Vehicle cannot enter maintenance if currently On Trip
      if (vehicle.status === 'On Trip') {
        throw new BadRequestError('Cannot put vehicle in maintenance while it is active on a trip');
      }

      if (vehicle.status === 'Retired') {
        throw new BadRequestError('Cannot log maintenance on a retired vehicle');
      }

      // Business Rule: Check if already in shop/maintenance
      const existing = await maintRepo.findActiveByVehicleId(vehicleId);
      if (existing) {
        throw new BadRequestError('Vehicle is already currently registered in an open maintenance session');
      }

      // 2. Perform updates: create log and set vehicle to In Shop
      const log = await maintRepo.create({
        vehicle_id: vehicleId,
        type,
        notes,
      });

      // Update log cost immediately if provided
      if (cost && cost > 0) {
        await maintRepo.update(log.id, { cost });
        log.cost = cost;
      }

      await vehicleRepo.update(vehicleId, { status: 'In Shop' });

      await client.query('COMMIT');
      logger.info({ vehicleId, logId: log.id }, 'Vehicle entered maintenance status');

      return mapMaintenance(log);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Complete (close) a maintenance log: restore vehicle status, log expense
   */
  async closeMaintenance(id) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const maintRepo = new MaintenanceRepository(client);
      const vehicleRepo = new VehicleRepository(client);

      // 1. Fetch log and lock
      const log = await maintRepo.findById(id);
      if (!log) {
        throw new NotFoundError('Maintenance record not found');
      }

      if (log.status !== 'Open') {
        throw new BadRequestError(`Cannot close maintenance. Log status is already '${log.status}'`);
      }

      // 2. Fetch vehicle and lock
      const vehicle = await vehicleRepo.findById(log.vehicle_id);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      // 3. Update log to Closed
      const updatedLog = await maintRepo.update(id, {
        status: 'Closed',
        completed_at: new Date(),
      });

      // 4. Restore vehicle status to Available (unless Retired)
      const targetVehicleStatus = vehicle.status === 'Retired' ? 'Retired' : 'Available';
      await vehicleRepo.update(log.vehicle_id, { status: targetVehicleStatus });

      // 5. Automatically log cost as a Maintenance Expense if cost > 0
      if (Number(log.cost) > 0) {
        const expenseRepo = new ExpenseRepository(client);
        await expenseRepo.create({
          vehicle_id: log.vehicle_id,
          maintenance_log_id: log.id,
          type: 'Maintenance',
          amount: Number(log.cost),
          description: `Maintenance service cost: ${log.type} (${log.notes || ''})`,
          expense_date: new Date(),
        });
      }

      await client.query('COMMIT');
      logger.info({ logId: id }, 'Maintenance log closed and expense registered');

      return mapMaintenance(updatedLog);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all maintenance logs
   */
  async getAllLogs(filters) {
    const maintRepo = new MaintenanceRepository();
    const rows = await maintRepo.findAll(filters);
    return rows.map(mapMaintenance);
  }

  /**
   * Fetch single log details
   */
  async getLogById(id) {
    const maintRepo = new MaintenanceRepository();
    const log = await maintRepo.findById(id);
    if (!log) {
      throw new NotFoundError('Maintenance record not found');
    }
    return mapMaintenance(log);
  }
}

module.exports = MaintenanceService;
