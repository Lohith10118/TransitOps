const TripService = require('../services/trip.service');
const { sendSuccess } = require('../utils/response');

class TripController {
  constructor() {
    this.tripService = new TripService();
  }

  create = async (req, res) => {
    // req.user is set by authentication check middleware
    const createdBy = req.user.id;
    const { source, destination, vehicleId, driverId, cargoWeight, distance } = req.body;

    const result = await this.tripService.createTrip({
      source,
      destination,
      vehicleId,
      driverId,
      cargoWeight,
      distance,
      createdBy,
    });

    return sendSuccess(res, result, 'Trip created successfully in Draft status', 201);
  };

  dispatch = async (req, res) => {
    const result = await this.tripService.dispatchTrip(req.params.id);
    return sendSuccess(res, result, 'Trip dispatched successfully');
  };

  complete = async (req, res) => {
    const { finalOdometer, fuelConsumed } = req.body;
    const result = await this.tripService.completeTrip(req.params.id, {
      finalOdometer,
      fuelConsumed,
    });
    return sendSuccess(res, result, 'Trip completed successfully');
  };

  cancel = async (req, res) => {
    const result = await this.tripService.cancelTrip(req.params.id);
    return sendSuccess(res, result, 'Trip cancelled successfully');
  };

  getAll = async (req, res) => {
    const filters = {};
    
    // If the authenticated user is a driver, automatically restrict to their own trips
    // To match user to driver, we need to find the driver ID. Let's do this mapping:
    // If user.role === 'driver', we query their driver profile
    if (req.user.role === 'driver') {
      const DriverRepository = require('../repositories/driver.repository');
      const driverRepo = new DriverRepository();
      const driver = await driverRepo.findByUserId(req.user.id);
      if (driver) {
        filters.driver_id = driver.id;
      } else {
        // If driver profile doesn't exist, return empty list
        return sendSuccess(res, [], 'No trips found for this driver profile');
      }
    }

    const result = await this.tripService.getAllTrips(filters);
    return sendSuccess(res, result, 'Trips list retrieved successfully');
  };

  getById = async (req, res) => {
    const result = await this.tripService.getTripById(req.params.id);
    return sendSuccess(res, result, 'Trip details retrieved successfully');
  };
}

module.exports = new TripController();
