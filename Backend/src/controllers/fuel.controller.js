const FuelService = require('../services/fuel.service');
const { sendSuccess } = require('../utils/response');

class FuelController {
  constructor() {
    this.fuelService = new FuelService();
  }

  create = async (req, res) => {
    const result = await this.fuelService.addFuelLog(req.body);
    return sendSuccess(res, result, 'Fuel purchase logged successfully', 201);
  };

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.vehicle_id) {
      filters.vehicle_id = req.query.vehicle_id;
    }
    if (req.query.trip_id) {
      filters.trip_id = req.query.trip_id;
    }
    const result = await this.fuelService.getFuelLogs(filters);
    return sendSuccess(res, result, 'Fuel logs history retrieved successfully');
  };
}

module.exports = new FuelController();
