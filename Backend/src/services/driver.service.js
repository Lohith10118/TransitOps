const DriverRepository = require('../repositories/driver.repository');
const { ConflictError, NotFoundError, BadRequestError } = require('../utils/AppError');
const { mapDriver } = require('../utils/mappers');
const { logger } = require('../config/logger');

class DriverService {
  constructor() {
    this.driverRepository = new DriverRepository();
  }

  /**
   * Get all active drivers
   */
  async getAllDrivers(filters) {
    const rows = await this.driverRepository.findAll(filters);
    return rows.map(mapDriver);
  }

  /**
   * Find driver details by ID
   */
  async getDriverById(id) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }
    return mapDriver(driver);
  }

  /**
   * Find driver details by linked User login ID
   */
  async getDriverByUserId(userId) {
    const driver = await this.driverRepository.findByUserId(userId);
    if (!driver) {
      throw new NotFoundError('Driver profile not found');
    }
    return mapDriver(driver);
  }

  /**
   * Get active drivers ready for assignment
   */
  async getAvailableDrivers() {
    const rows = await this.driverRepository.findAvailableForDispatch();
    return rows.map(mapDriver);
  }

  /**
   * Create a new driver profile
   */
  async createDriver(data) {
    const name = data.name || data.full_name;
    const licenseNo = data.licenseNo || data.license_number;
    const licenseCategory = data.licenseCategory || data.license_category || 'LMV';
    const licenseExpiry = data.licenseExpiry || data.license_expiry;
    const contact = data.contact || '';
    const safetyScore = data.safetyScore !== undefined ? data.safetyScore : (data.safety_score !== undefined ? data.safety_score : 100.00);

    // Business Rule: License number must be unique
    const existingLicense = await this.driverRepository.findByLicenseNumber(licenseNo);
    if (existingLicense) {
      throw new ConflictError(`Driver with license number '${licenseNo}' is already registered`);
    }

    if (data.user_id) {
      const existingUserLink = await this.driverRepository.findByUserId(data.user_id);
      if (existingUserLink) {
        throw new ConflictError('This user login account is already linked to another driver profile');
      }
    }

    const newDriver = await this.driverRepository.create({
      user_id: data.user_id,
      full_name: name,
      license_number: licenseNo,
      license_category: licenseCategory,
      license_expiry: licenseExpiry,
      contact: contact,
      safety_score: safetyScore,
    });

    logger.info({ driverId: newDriver.id, name: newDriver.full_name }, 'New driver registered');
    return mapDriver(newDriver);
  }

  /**
   * Update driver fields
   */
  async updateDriver(id, updates) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    if (driver.status === 'On Trip') {
      throw new BadRequestError('Cannot modify driver fields while they are currently dispatched on a trip');
    }

    const dbUpdates = {};
    
    const name = updates.name !== undefined ? updates.name : updates.full_name;
    const licenseNo = updates.licenseNo !== undefined ? updates.licenseNo : updates.license_number;
    const licenseCategory = updates.licenseCategory !== undefined ? updates.licenseCategory : updates.license_category;
    const licenseExpiry = updates.licenseExpiry !== undefined ? updates.licenseExpiry : updates.license_expiry;
    const contact = updates.contact;
    const safetyScore = updates.safetyScore !== undefined ? updates.safetyScore : updates.safety_score;

    if (updates.user_id !== undefined) dbUpdates.user_id = updates.user_id;
    if (name !== undefined) dbUpdates.full_name = name;
    if (licenseNo !== undefined) dbUpdates.license_number = licenseNo;
    if (licenseCategory !== undefined) dbUpdates.license_category = licenseCategory;
    if (licenseExpiry !== undefined) dbUpdates.license_expiry = licenseExpiry;
    if (contact !== undefined) dbUpdates.contact = contact;
    if (safetyScore !== undefined) dbUpdates.safety_score = safetyScore;

    // Business Rule: License number must be unique
    if (dbUpdates.license_number !== undefined && dbUpdates.license_number !== driver.license_number) {
      const existingLicense = await this.driverRepository.findByLicenseNumber(dbUpdates.license_number);
      if (existingLicense) {
        throw new ConflictError(`Driver with license number '${dbUpdates.license_number}' is already registered`);
      }
    }

    // Business Rule: user_id must be unique
    if (dbUpdates.user_id !== undefined && dbUpdates.user_id !== driver.user_id && dbUpdates.user_id !== null) {
      const existingUserLink = await this.driverRepository.findByUserId(dbUpdates.user_id);
      if (existingUserLink) {
        throw new ConflictError('This user login account is already linked to another driver profile');
      }
    }

    const updated = await this.driverRepository.update(id, dbUpdates);
    logger.info({ driverId: id }, 'Driver record updated');
    return mapDriver(updated);
  }

  /**
   * Manually update status of a driver
   */
  async updateDriverStatus(id, newStatus) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    if (driver.status === 'On Trip' && newStatus !== 'On Trip') {
      throw new BadRequestError('Cannot manually change driver status while they are active on a trip. Complete or cancel the trip first.');
    }

    if (newStatus === 'Available') {
      const expiryDate = new Date(driver.license_expiry);
      if (expiryDate < new Date()) {
        throw new BadRequestError('Cannot set status to Available. Driver license has expired.');
      }
    }

    const updated = await this.driverRepository.update(id, { status: newStatus });
    logger.info({ driverId: id, oldStatus: driver.status, newStatus }, 'Driver status changed');
    return mapDriver(updated);
  }

  /**
   * Soft-delete a driver
   */
  async deleteDriver(id) {
    const driver = await this.driverRepository.findById(id);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    if (driver.status === 'On Trip') {
      throw new BadRequestError('Cannot delete driver profile while they are active on a trip');
    }

    await this.driverRepository.softDelete(id);
    logger.info({ driverId: id }, 'Driver profile soft-deleted');
    return { id, message: 'Driver deleted successfully' };
  }
}

module.exports = DriverService;
