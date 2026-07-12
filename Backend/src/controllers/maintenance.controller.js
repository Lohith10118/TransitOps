const MaintenanceService = require('../services/maintenance.service');
const { sendSuccess } = require('../utils/response');

class MaintenanceController {
  constructor() {
    this.maintenanceService = new MaintenanceService();
  }

  start = async (req, res) => {
    const { vehicle_id, description } = req.body;
    const result = await this.maintenanceService.startMaintenance({
      vehicle_id,
      description,
    });
    return sendSuccess(res, result, 'Vehicle checked into maintenance successfully', 201);
  };

  complete = async (req, res) => {
    const { cost } = req.body;
    const result = await this.maintenanceService.completeMaintenance(req.params.id, { cost });
    return sendSuccess(res, result, 'Vehicle maintenance completed successfully', 200);
  };

  getHistory = async (req, res) => {
    const filters = {};
    if (req.query.vehicle_id) {
      filters.vehicle_id = req.query.vehicle_id;
    }
    if (req.query.status) {
      filters.status = req.query.status;
    }
    const result = await this.maintenanceService.getMaintenanceHistory(filters);
    return sendSuccess(res, result, 'Maintenance history logs retrieved successfully');
  };
}

module.exports = new MaintenanceController();
