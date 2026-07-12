const MaintenanceService = require('../services/maintenance.service');
const { sendSuccess } = require('../utils/response');

class MaintenanceController {
  constructor() {
    this.maintenanceService = new MaintenanceService();
  }

  create = async (req, res) => {
    const { vehicleId, type, cost, notes } = req.body;
    const result = await this.maintenanceService.createMaintenance({
      vehicleId,
      type,
      cost,
      notes,
    });
    return sendSuccess(res, result, 'Vehicle checked into maintenance successfully', 201);
  };

  close = async (req, res) => {
    const result = await this.maintenanceService.closeMaintenance(req.params.id);
    return sendSuccess(res, result, 'Vehicle maintenance completed successfully', 200);
  };

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.vehicleId) {
      filters.vehicle_id = req.query.vehicleId;
    }
    if (req.query.status) {
      filters.status = req.query.status;
    }
    const result = await this.maintenanceService.getAllLogs(filters);
    return sendSuccess(res, result, 'Maintenance logs retrieved successfully');
  };

  getById = async (req, res) => {
    const result = await this.maintenanceService.getLogById(req.params.id);
    return sendSuccess(res, result, 'Maintenance log details retrieved successfully');
  };
}

module.exports = new MaintenanceController();
