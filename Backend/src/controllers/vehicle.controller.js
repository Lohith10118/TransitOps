const VehicleService = require('../services/vehicle.service');
const { sendSuccess } = require('../utils/response');

class VehicleController {
  constructor() {
    this.vehicleService = new VehicleService();
  }

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.status) {
      filters.status = req.query.status;
    }
    const result = await this.vehicleService.getAllVehicles(filters);
    return sendSuccess(res, result, 'Vehicles retrieved successfully');
  };

  getById = async (req, res) => {
    const result = await this.vehicleService.getVehicleById(req.params.id);
    return sendSuccess(res, result, 'Vehicle details retrieved successfully');
  };

  getAvailable = async (req, res) => {
    const result = await this.vehicleService.getAvailableVehicles();
    return sendSuccess(res, result, 'Available vehicles for dispatch retrieved successfully');
  };

  create = async (req, res) => {
    const result = await this.vehicleService.createVehicle(req.body);
    return sendSuccess(res, result, 'Vehicle registered successfully', 201);
  };

  update = async (req, res) => {
    const result = await this.vehicleService.updateVehicle(req.params.id, req.body);
    return sendSuccess(res, result, 'Vehicle details updated successfully');
  };

  patchStatus = async (req, res) => {
    const result = await this.vehicleService.updateVehicleStatus(req.params.id, req.body.status);
    return sendSuccess(res, result, 'Vehicle status updated successfully');
  };

  delete = async (req, res) => {
    const result = await this.vehicleService.deleteVehicle(req.params.id);
    return sendSuccess(res, result, 'Vehicle deleted successfully');
  };
}

module.exports = new VehicleController();
