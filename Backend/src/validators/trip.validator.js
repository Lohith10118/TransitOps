const { z } = require('zod');

const createTripSchema = z.object({
  body: z.object({
    source: z.string().min(2, 'Source must be at least 2 characters long').max(255),
    destination: z.string().min(2, 'Destination must be at least 2 characters long').max(255),
    vehicleId: z.string().uuid('Invalid vehicle ID format'),
    driverId: z.string().uuid('Invalid driver ID format'),
    cargoWeight: z.number().positive('Cargo weight must be a positive number'),
    distance: z.number().positive('Planned distance must be a positive number'),
  }),
});

const completeTripSchema = z.object({
  body: z.object({
    finalOdometer: z.number().nonnegative('Final odometer reading cannot be negative'),
    fuelConsumed: z.number().nonnegative('Fuel consumed cannot be negative').optional(),
  }),
});

module.exports = {
  createTripSchema,
  completeTripSchema,
};
