const DriverService = require('../services/driver.service');
const { sendSuccess } = require('../utils/response');

class DriverController {
  constructor() {
    this.driverService = new DriverService();
  }

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.status) {
      filters.status = req.query.status;
    }
    const result = await this.driverService.getAllDrivers(filters);
    return sendSuccess(res, result, 'Drivers retrieved successfully');
  };

  getById = async (req, res) => {
    const result = await this.driverService.getDriverById(req.params.id);
    return sendSuccess(res, result, 'Driver details retrieved successfully');
  };

  getProfile = async (req, res) => {
    const result = await this.driverService.getDriverByUserId(req.user.id);
    return sendSuccess(res, result, 'Driver profile retrieved successfully');
  };

  getAvailable = async (req, res) => {
    const result = await this.driverService.getAvailableDrivers();
    return sendSuccess(res, result, 'Available drivers for dispatch retrieved successfully');
  };

  create = async (req, res) => {
    const result = await this.driverService.createDriver(req.body);
    return sendSuccess(res, result, 'Driver registered successfully', 201);
  };

  update = async (req, res) => {
    const result = await this.driverService.updateDriver(req.params.id, req.body);
    return sendSuccess(res, result, 'Driver details updated successfully');
  };

  patchStatus = async (req, res) => {
    const result = await this.driverService.updateDriverStatus(req.params.id, req.body.status);
    return sendSuccess(res, result, 'Driver status updated successfully');
  };

  delete = async (req, res) => {
    const result = await this.driverService.deleteDriver(req.params.id);
    return sendSuccess(res, result, 'Driver deleted successfully');
  };
}

module.exports = new DriverController();
