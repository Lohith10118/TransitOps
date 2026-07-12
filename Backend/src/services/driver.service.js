const DriverRepository = require('../repositories/driver.repository');
const { ConflictError, NotFoundError, BadRequestError } = require('../utils/AppError');
const { logger } = require('../config/logger');

class DriverService {
  constructor() {
    this.driverRepository = new DriverRepository();
  }

  /**
   * Get all active drivers
   */
  async getAllDrivers(filters) {
    return await this.driverRepository.findAll(filters);
  }

  /**
   * Find driver details by ID
   */
  async getDriverById(id) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }
    return driver;
  }

  /**
   * Get active drivers ready for assignment (who are Available and have valid licenses)
   */
  async getAvailableDrivers() {
    return await this.driverRepository.findAvailableForDispatch();
  }

  /**
   * Create a new driver profile
   */
  async createDriver(data) {
    // Business Rule: License number must be unique
    const existingLicense = await this.driverRepository.findByLicenseNumber(data.license_number);
    if (existingLicense) {
      throw new ConflictError(`Driver with license number '${data.license_number}' is already registered`);
    }

    // Business Rule: user_id must be unique (if provided)
    if (data.user_id) {
      const existingUserLink = await this.driverRepository.findByUserId(data.user_id);
      if (existingUserLink) {
        throw new ConflictError('This user login account is already linked to another driver profile');
      }
    }

    const newDriver = await this.driverRepository.create(data);
    logger.info({ driverId: newDriver.id, name: newDriver.full_name }, 'New driver registered');
    return newDriver;
  }

  /**
   * Update driver fields
   */
  async updateDriver(id, updates) {
    // 1. Fetch current record
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    // Business Rule: Prevent changes if driver is currently on a trip
    if (driver.status === 'On Trip') {
      throw new BadRequestError('Cannot modify driver fields while they are currently dispatched on a trip');
    }

    // Business Rule: License number must be unique
    if (updates.license_number !== undefined && updates.license_number !== driver.license_number) {
      const existingLicense = await this.driverRepository.findByLicenseNumber(updates.license_number);
      if (existingLicense) {
        throw new ConflictError(`Driver with license number '${updates.license_number}' is already registered`);
      }
    }

    // Business Rule: user_id must be unique
    if (updates.user_id !== undefined && updates.user_id !== driver.user_id && updates.user_id !== null) {
      const existingUserLink = await this.driverRepository.findByUserId(updates.user_id);
      if (existingUserLink) {
        throw new ConflictError('This user login account is already linked to another driver profile');
      }
    }

    const updated = await this.driverRepository.update(id, updates);
    logger.info({ driverId: id }, 'Driver record updated');
    return updated;
  }

  /**
   * Manually update status of a driver (e.g. Suspend or Off duty)
   */
  async updateDriverStatus(id, newStatus) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    // Business Rule: Block manual status alterations for active dispatched drivers
    if (driver.status === 'On Trip' && newStatus !== 'On Trip') {
      throw new BadRequestError('Cannot manually change driver status while they are active on a trip. Complete or cancel the trip first.');
    }

    // Business Rule: Block manual status changes to Available if license is expired
    if (newStatus === 'Available') {
      const expiryDate = new Date(driver.license_expiry);
      if (expiryDate < new Date()) {
        throw new BadRequestError('Cannot set status to Available. Driver license has expired.');
      }
    }

    const updated = await this.driverRepository.update(id, { status: newStatus });
    logger.info({ driverId: id, oldStatus: driver.status, newStatus }, 'Driver status changed');
    return updated;
  }

  /**
   * Soft-delete a driver
   */
  async deleteDriver(id) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    // Business Rule: Drivers on trip cannot be deleted
    if (driver.status === 'On Trip') {
      throw new BadRequestError('Cannot delete driver profile while they are active on a trip');
    }

    await this.driverRepository.softDelete(id);
    logger.info({ driverId: id }, 'Driver profile soft-deleted');
    return { id, message: 'Driver deleted successfully' };
  }
}

module.exports = DriverService;
