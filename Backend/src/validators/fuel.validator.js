const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createFuelSchema = z.object({
  body: z.object({
    vehicle_id: z.string().uuid('Invalid vehicle ID format'),
    driver_id: z.string().uuid('Invalid driver ID format').nullable().optional(),
    trip_id: z.string().uuid('Invalid trip ID format').nullable().optional(),
    fuel_quantity_liters: z.number().positive('Fuel quantity must be a positive value'),
    cost: z.number().positive('Fuel cost must be a positive value'),
    fuel_date: z.string()
      .regex(dateRegex, 'Fuel date must be in YYYY-MM-DD format')
      .optional(),
    odometer_reading: z.number().nonnegative('Odometer reading cannot be negative'),
  }),
});

module.exports = {
  createFuelSchema,
};
