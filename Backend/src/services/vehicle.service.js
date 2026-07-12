const VehicleRepository = require('../repositories/vehicle.repository');
const { ConflictError, NotFoundError, BadRequestError } = require('../utils/AppError');
const { mapVehicle } = require('../utils/mappers');
const { logger } = require('../config/logger');

class VehicleService {
  constructor() {
    this.vehicleRepository = new VehicleRepository();
  }

  /**
   * Get all active vehicles
   */
  async getAllVehicles(filters) {
    const rows = await this.vehicleRepository.findAll(filters);
    return rows.map(mapVehicle);
  }

  /**
   * Find vehicle details by ID
   */
  async getVehicleById(id) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }
    return mapVehicle(vehicle);
  }

  /**
   * Get active vehicles ready for assignment
   */
  async getAvailableVehicles() {
    const rows = await this.vehicleRepository.findAvailableForDispatch();
    return rows.map(mapVehicle);
  }

  /**
   * Register a new vehicle
   */
  async createVehicle(data) {
    const regNo = data.regNo || data.registration_number;
    const name = data.name || data.model;
    const type = data.type || 'Van';
    const fuelType = data.fuelType || data.fuel_type || 'Diesel';
    const maxLoad = data.maxLoad !== undefined ? data.maxLoad : data.capacity_kg;
    const odometer = data.odometer !== undefined ? data.odometer : (data.odometer_km !== undefined ? data.odometer_km : 0);
    const cost = data.cost !== undefined ? data.cost : data.acquisition_cost;
    const region = data.region || 'Hyderabad';

    // Business Rule: Registration number must be unique
    const existing = await this.vehicleRepository.findByRegistrationNumber(regNo);
    if (existing) {
      throw new ConflictError(`Vehicle with registration plate '${regNo}' is already registered`);
    }

    const newVehicle = await this.vehicleRepository.create({
      registration_number: regNo,
      model: name,
      type,
      fuel_type: fuelType,
      capacity_kg: maxLoad,
      odometer_km: odometer,
      acquisition_cost: cost,
      region,
    });

    logger.info({ vehicleId: newVehicle.id, regNum: newVehicle.registration_number }, 'New vehicle registered');
    return mapVehicle(newVehicle);
  }

  /**
   * Update vehicle fields
   */
  async updateVehicle(id, updates) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    const dbUpdates = {};
    
    const regNo = updates.regNo !== undefined ? updates.regNo : updates.registration_number;
    const name = updates.name !== undefined ? updates.name : updates.model;
    const type = updates.type;
    const fuelType = updates.fuelType !== undefined ? updates.fuelType : updates.fuel_type;
    const maxLoad = updates.maxLoad !== undefined ? updates.maxLoad : updates.capacity_kg;
    const odometer = updates.odometer !== undefined ? updates.odometer : updates.odometer_km;
    const cost = updates.cost !== undefined ? updates.cost : updates.acquisition_cost;
    const region = updates.region;

    if (regNo !== undefined) dbUpdates.registration_number = regNo;
    if (name !== undefined) dbUpdates.model = name;
    if (type !== undefined) dbUpdates.type = type;
    if (fuelType !== undefined) dbUpdates.fuel_type = fuelType;
    if (maxLoad !== undefined) dbUpdates.capacity_kg = maxLoad;
    if (odometer !== undefined) dbUpdates.odometer_km = odometer;
    if (cost !== undefined) dbUpdates.acquisition_cost = cost;
    if (region !== undefined) dbUpdates.region = region;

    // Business Rule: Odometer must never decrease
    if (dbUpdates.odometer_km !== undefined && dbUpdates.odometer_km < Number(vehicle.odometer_km)) {
      throw new BadRequestError(
        `Odometer reading cannot be decreased. Current: ${vehicle.odometer_km} km. Provided: ${dbUpdates.odometer_km} km.`
      );
    }

    // Business Rule: Prevent changes to registration number if already taken
    if (dbUpdates.registration_number !== undefined && dbUpdates.registration_number !== vehicle.registration_number) {
      const existing = await this.vehicleRepository.findByRegistrationNumber(dbUpdates.registration_number);
      if (existing) {
        throw new ConflictError(`Vehicle with registration plate '${dbUpdates.registration_number}' is already registered`);
      }
    }

    // Business Rule: Block modifications to vehicles currently on a trip
    if (vehicle.status === 'On Trip') {
      throw new BadRequestError('Cannot modify vehicle fields while it is currently dispatched on trip');
    }

    const updated = await this.vehicleRepository.update(id, dbUpdates);
    logger.info({ vehicleId: id }, 'Vehicle record updated');
    return mapVehicle(updated);
  }

  /**
   * Manually update status of a vehicle
   */
  async updateVehicleStatus(id, newStatus) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    if (vehicle.status === 'On Trip' && newStatus !== 'On Trip') {
      throw new BadRequestError('Cannot manually change vehicle status while it is on a trip. Complete or cancel the trip first.');
    }

    if (vehicle.status === 'Retired' && newStatus !== 'Retired') {
      throw new BadRequestError('Cannot reactivate a Retired vehicle.');
    }

    const updated = await this.vehicleRepository.update(id, { status: newStatus });
    logger.info({ vehicleId: id, oldStatus: vehicle.status, newStatus }, 'Vehicle status changed');
    return mapVehicle(updated);
  }

  /**
   * Soft-delete a vehicle
   */
  async deleteVehicle(id) {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    if (vehicle.status === 'On Trip') {
      throw new BadRequestError('Cannot delete vehicle while it is active on a trip');
    }

    await this.vehicleRepository.softDelete(id);
    logger.info({ vehicleId: id }, 'Vehicle record soft-deleted');
    return { id, message: 'Vehicle deleted successfully' };
  }
}

module.exports = VehicleService;
