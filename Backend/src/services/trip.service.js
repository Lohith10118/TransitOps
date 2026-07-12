const TripRepository = require('../repositories/trip.repository');
const VehicleRepository = require('../repositories/vehicle.repository');
const DriverRepository = require('../repositories/driver.repository');
const FuelRepository = require('../repositories/fuel.repository');
const ExpenseRepository = require('../repositories/expense.repository');
const { getClient } = require('../config/db');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const { mapTrip } = require('../utils/mappers');
const { logger } = require('../config/logger');

class TripService {
  /**
   * Create a draft trip record
   */
  async createTrip({ source, destination, vehicleId, driverId, cargoWeight, distance, createdBy }) {
    const vehicleRepo = new VehicleRepository();
    const driverRepo = new DriverRepository();
    const tripRepo = new TripRepository();

    // 1. Check vehicle existence and eligibility
    const vehicle = await vehicleRepo.findById(vehicleId);
    if (!vehicle) {
      throw new NotFoundError('Vehicle record not found');
    }

    if (vehicle.status !== 'Available') {
      throw new BadRequestError(`Cannot schedule vehicle. Current status is '${vehicle.status}'.`);
    }

    // Business Rule: Cargo weight must not exceed maximum load capacity
    if (cargoWeight > Number(vehicle.capacity_kg)) {
      throw new BadRequestError(
        `Cargo weight (${cargoWeight} kg) exceeds vehicle max load capacity (${vehicle.capacity_kg} kg)`
      );
    }

    // 2. Check driver existence, eligibility, and license validity
    const driver = await driverRepo.findById(driverId);
    if (!driver) {
      throw new NotFoundError('Driver record not found');
    }

    if (driver.status !== 'Available') {
      throw new BadRequestError(`Cannot assign driver. Current status is '${driver.status}'.`);
    }

    // Business Rule: Driver license expiry check
    const expiry = new Date(driver.license_expiry);
    if (expiry < new Date()) {
      throw new BadRequestError('Cannot assign driver. Driving license has expired.');
    }

    // 3. Create trip record in Draft status
    const trip = await tripRepo.create({
      source,
      destination,
      vehicle_id: vehicleId,
      driver_id: driverId,
      cargo_weight_kg: cargoWeight,
      planned_distance_km: distance,
      created_by: createdBy,
    });

    return mapTrip(trip);
  }

  /**
   * Dispatch a trip: vehicle and driver statuses automatically set to 'On Trip'
   * Wrap operations in database transaction blocks with locks
   */
  async dispatchTrip(id) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const tripRepo = new TripRepository(client);
      const vehicleRepo = new VehicleRepository(client);
      const driverRepo = new DriverRepository(client);

      // 1. Fetch trip details and lock it
      const trip = await tripRepo.findById(id);
      if (!trip) {
        throw new NotFoundError('Trip record not found');
      }

      if (trip.status !== 'Draft') {
        throw new BadRequestError(`Cannot dispatch trip. Status is currently '${trip.status}'`);
      }

      // 2. Lock and verify vehicle status is Available
      const vehicle = await vehicleRepo.findById(trip.vehicle_id);
      if (!vehicle || vehicle.status !== 'Available') {
        throw new BadRequestError('Vehicle is no longer available for dispatch');
      }

      // 3. Lock and verify driver status is Available & license is not expired
      const driver = await driverRepo.findById(trip.driver_id);
      if (!driver || driver.status !== 'Available') {
        throw new BadRequestError('Driver is no longer available for dispatch');
      }

      const expiry = new Date(driver.license_expiry);
      if (expiry < new Date()) {
        throw new BadRequestError('Cannot dispatch. Driver license has expired.');
      }

      // 4. Perform atomic updates
      const updatedTrip = await tripRepo.update(id, {
        status: 'Dispatched',
        dispatched_at: new Date(),
        start_odometer: vehicle.odometer_km,
      });

      await vehicleRepo.update(trip.vehicle_id, { status: 'On Trip' });
      await driverRepo.update(trip.driver_id, { status: 'On Trip' });

      await client.query('COMMIT');
      logger.info({ tripId: id }, 'Trip successfully dispatched');

      return mapTrip(updatedTrip);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Complete trip: vehicle and driver status restored to Available, odometer updated
   */
  async completeTrip(id, { finalOdometer, fuelConsumed }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const tripRepo = new TripRepository(client);
      const vehicleRepo = new VehicleRepository(client);
      const driverRepo = new DriverRepository(client);

      // 1. Fetch trip and lock
      const trip = await tripRepo.findById(id);
      if (!trip) {
        throw new NotFoundError('Trip record not found');
      }

      if (trip.status !== 'Dispatched') {
        throw new BadRequestError(`Cannot complete trip. Status must be 'Dispatched'. Current: '${trip.status}'`);
      }

      // 2. Fetch vehicle and driver and lock
      const vehicle = await vehicleRepo.findById(trip.vehicle_id);
      if (!vehicle) {
        throw new NotFoundError('Vehicle record not found');
      }

      // Business Rule: Odometer reading must never decrease
      if (finalOdometer < Number(vehicle.odometer_km)) {
        throw new BadRequestError(
          `Final odometer reading (${finalOdometer} km) cannot be less than current odometer (${vehicle.odometer_km} km)`
        );
      }

      // 3. Update trip record
      const updatedTrip = await tripRepo.update(id, {
        status: 'Completed',
        completed_at: new Date(),
        end_odometer: finalOdometer,
      });

      // 4. Restore vehicle status to Available and update odometer
      await vehicleRepo.update(trip.vehicle_id, {
        status: vehicle.status === 'Retired' ? 'Retired' : 'Available',
        odometer_km: finalOdometer,
      });

      // 5. Restore driver status to Available
      await driverRepo.update(trip.driver_id, { status: 'Available' });

      // 6. Automatically log fuel consumed as an expense if provided
      if (fuelConsumed && fuelConsumed > 0) {
        const fuelRepo = new FuelRepository(client);
        const expenseRepo = new ExpenseRepository(client);

        // Assume average cost of 95 INR per liter for this transaction
        const estimatedFuelCost = fuelConsumed * 95.00;

        await fuelRepo.create({
          vehicle_id: trip.vehicle_id,
          driver_id: trip.driver_id,
          trip_id: trip.id,
          fuel_quantity_liters: fuelConsumed,
          cost: estimatedFuelCost,
          fuel_date: new Date(),
          odometer_reading: finalOdometer,
        });

        await expenseRepo.create({
          vehicle_id: trip.vehicle_id,
          trip_id: trip.id,
          type: 'Fuel',
          amount: estimatedFuelCost,
          description: `Auto-logged fuel during trip completion: ${fuelConsumed} liters`,
          expense_date: new Date(),
        });
      }

      await client.query('COMMIT');
      logger.info({ tripId: id }, 'Trip successfully completed');

      return mapTrip(updatedTrip);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Cancel a dispatched trip: vehicle and driver status restored to Available
   */
  async cancelTrip(id) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const tripRepo = new TripRepository(client);
      const vehicleRepo = new VehicleRepository(client);
      const driverRepo = new DriverRepository(client);

      const trip = await tripRepo.findById(id);
      if (!trip) {
        throw new NotFoundError('Trip record not found');
      }

      if (trip.status !== 'Dispatched' && trip.status !== 'Draft') {
        throw new BadRequestError(`Cannot cancel trip in status '${trip.status}'`);
      }

      // Update statuses
      const updatedTrip = await tripRepo.update(id, {
        status: 'Cancelled',
        cancelled_at: new Date(),
      });

      const vehicle = await vehicleRepo.findById(trip.vehicle_id);
      if (vehicle && vehicle.status !== 'Retired') {
        await vehicleRepo.update(trip.vehicle_id, { status: 'Available' });
      }

      await driverRepo.update(trip.driver_id, { status: 'Available' });

      await client.query('COMMIT');
      logger.info({ tripId: id }, 'Trip successfully cancelled');

      return mapTrip(updatedTrip);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all trips with mappers mapping applied
   */
  async getAllTrips(filters) {
    const tripRepo = new TripRepository();
    const rows = await tripRepo.findAll(filters);
    return rows.map(mapTrip);
  }

  /**
   * Fetch single trip details
   */
  async getTripById(id) {
    const tripRepo = new TripRepository();
    const trip = await tripRepo.findById(id);
    if (!trip) {
      throw new NotFoundError('Trip record not found');
    }
    return mapTrip(trip);
  }
}

module.exports = TripService;
