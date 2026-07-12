const FuelService = require('../services/fuel.service');
const { sendSuccess } = require('../utils/response');

class FuelController {
  constructor() {
    this.fuelService = new FuelService();
  }

  create = async (req, res) => {
    const { vehicleId, liters, cost, date } = req.body;
    const result = await this.fuelService.addFuelLog({
      vehicleId,
      liters,
      cost,
      date,
      userId: req.user.id,
      userRole: req.user.role,
    });
    return sendSuccess(res, result, 'Fuel purchase logged successfully', 201);
  };

  getAll = async (req, res) => {
    const filters = {};
    if (req.query.vehicleId) {
      filters.vehicle_id = req.query.vehicleId;
    }
    if (req.query.tripId) {
      filters.trip_id = req.query.tripId;
    }
    const result = await this.fuelService.getFuelLogs(filters);
    return sendSuccess(res, result, 'Fuel logs history retrieved successfully');
  };
}

module.exports = new FuelController();
