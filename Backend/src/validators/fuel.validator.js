const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createFuelSchema = z.object({
  body: z.object({
    vehicleId: z.string().uuid('Invalid vehicle ID format').optional(),
    vehicle_id: z.string().uuid('Invalid vehicle ID format').optional(),
    
    driverId: z.string().uuid('Invalid driver ID format').nullable().optional(),
    driver_id: z.string().uuid('Invalid driver ID format').nullable().optional(),
    
    tripId: z.string().uuid('Invalid trip ID format').nullable().optional(),
    trip_id: z.string().uuid('Invalid trip ID format').nullable().optional(),
    
    liters: z.number().positive('Fuel quantity must be a positive value').optional(),
    fuel_quantity_liters: z.number().positive('Fuel quantity must be a positive value').optional(),
    
    cost: z.number().positive('Fuel cost must be a positive value'),
    
    date: z.string().regex(dateRegex, 'Fuel date must be in YYYY-MM-DD format').optional(),
    fuel_date: z.string().regex(dateRegex, 'Fuel date must be in YYYY-MM-DD format').optional(),
    
    odometerReading: z.number().nonnegative().optional(),
    odometer_reading: z.number().nonnegative().optional(),
  }).refine((data) => {
    return (data.vehicleId || data.vehicle_id) && (data.liters || data.fuel_quantity_liters);
  }, { message: 'Must provide vehicle ID and fuel quantity' }),
});

module.exports = {
  createFuelSchema,
};
