const VehicleRepository = require('../repositories/vehicle.repository');
const { ConflictError, NotFoundError, BadRequestError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class VehicleService {
  constructor() {
    this.vehicleRepository = new VehicleRepository();
  }

  /**
   * Get all active vehicles
   */
  async getAllVehicles(filters) {
    return await this.vehicleRepository.findAll(filters);
  }

  /**
   * Find vehicle details by ID
   */
  async getVehicleById(id) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }
    return vehicle;
  }

  /**
   * Get active vehicles ready for assignment
   */
  async getAvailableVehicles() {
    return await this.vehicleRepository.findAvailableForDispatch();
  }

  /**
   * Register a new vehicle
   */
  async createVehicle(data) {
    // Business Rule: Registration number must be unique
    const existing = await this.vehicleRepository.findByRegistrationNumber(data.registration_number);
    if (existing) {
      throw new ConflictError(`Vehicle with registration plate '${data.registration_number}' is already registered`);
    }

    const newVehicle = await this.vehicleRepository.create(data);
    logger.info({ vehicleId: newVehicle.id, regNum: newVehicle.registration_number }, 'New vehicle registered');
    return newVehicle;
  }

  /**
   * Update vehicle fields
   */
  async updateVehicle(id, updates) {
    // 1. Fetch current record
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    // Business Rule: Odometer must never decrease
    if (updates.odometer_km !== undefined && updates.odometer_km < Number(vehicle.odometer_km)) {
      throw new BadRequestError(
        `Odometer reading cannot be decreased. Current: ${vehicle.odometer_km} km. Provided: ${updates.odometer_km} km.`
      );
    }

    // Business Rule: Prevent changes to registration number if already taken
    if (updates.registration_number !== undefined && updates.registration_number !== vehicle.registration_number) {
      const existing = await this.vehicleRepository.findByRegistrationNumber(updates.registration_number);
      if (existing) {
        throw new ConflictError(`Vehicle with registration plate '${updates.registration_number}' is already registered`);
      }
    }

    // Business Rule: Block modifications to vehicles currently on a trip
    if (vehicle.status === 'On Trip') {
      throw new BadRequestError('Cannot modify vehicle fields while it is currently dispatched on trip');
    }

    const updated = await this.vehicleRepository.update(id, updates);
    logger.info({ vehicleId: id }, 'Vehicle record updated');
    return updated;
  }

  /**
   * Manually update status of a vehicle
   */
  async updateVehicleStatus(id, newStatus) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    // Business Rule: Block manual status alterations for dispatched vehicles
    if (vehicle.status === 'On Trip' && newStatus !== 'On Trip') {
      throw new BadRequestError('Cannot manually change vehicle status while it is on a trip. Complete or cancel the trip first.');
    }

    // Business Rule: Block using retired vehicles
    if (vehicle.status === 'Retired' && newStatus !== 'Retired') {
      throw new BadRequestError('Cannot reactivate a Retired vehicle.');
    }

    const updated = await this.vehicleRepository.update(id, { status: newStatus });
    logger.info({ vehicleId: id, oldStatus: vehicle.status, newStatus }, 'Vehicle status changed');
    return updated;
  }

  /**
   * Soft-delete a vehicle
   */
  async deleteVehicle(id) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    // Business Rule: Vehicles on trip cannot be deleted
    if (vehicle.status === 'On Trip') {
      throw new BadRequestError('Cannot delete vehicle while it is active on a trip');
    }

    await this.vehicleRepository.softDelete(id);
    logger.info({ vehicleId: id }, 'Vehicle record soft-deleted');
    return { id, message: 'Vehicle deleted successfully' };
  }
}

module.exports = VehicleService;
