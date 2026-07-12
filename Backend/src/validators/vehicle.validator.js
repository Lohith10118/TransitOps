const { z } = require('zod');

const createVehicleSchema = z.object({
  body: z.object({
    regNo: z.string().min(3).max(20).optional(),
    registration_number: z.string().min(3).max(20).optional(),
    
    name: z.string().min(2).max(100).optional(),
    model: z.string().min(2).max(100).optional(),
    
    type: z.enum(['Van', 'Truck', 'Bus']).default('Van'),
    fuelType: z.enum(['Diesel', 'Petrol']).optional(),
    fuel_type: z.enum(['Diesel', 'Petrol']).optional(),
    
    maxLoad: z.number().positive().optional(),
    capacity_kg: z.number().positive().optional(),
    
    odometer: z.number().nonnegative().optional(),
    odometer_km: z.number().nonnegative().optional(),
    
    cost: z.number().nonnegative().optional(),
    acquisition_cost: z.number().nonnegative().optional(),
    
    region: z.string().min(2).default('Hyderabad'),
  }).refine((data) => {
    return (data.regNo || data.registration_number) && (data.name || data.model);
  }, { message: 'Must provide registration number and model name' }),
});

const updateVehicleSchema = z.object({
  body: z.object({
    regNo: z.string().min(3).max(20).optional(),
    registration_number: z.string().min(3).max(20).optional(),
    
    name: z.string().min(2).max(100).optional(),
    model: z.string().min(2).max(100).optional(),
    
    type: z.enum(['Van', 'Truck', 'Bus']).optional(),
    fuelType: z.enum(['Diesel', 'Petrol']).optional(),
    fuel_type: z.enum(['Diesel', 'Petrol']).optional(),
    
    maxLoad: z.number().positive().optional(),
    capacity_kg: z.number().positive().optional(),
    
    odometer: z.number().nonnegative().optional(),
    odometer_km: z.number().nonnegative().optional(),
    
    cost: z.number().nonnegative().optional(),
    acquisition_cost: z.number().nonnegative().optional(),
    
    region: z.string().min(2).optional(),
  }),
});

const patchStatusSchema = z.object({
  body: z.object({
    status: z.enum(['Available', 'On Trip', 'In Shop', 'Retired'], {
      errorMap: () => ({ message: 'Status must be Available, On Trip, In Shop, or Retired' }),
    }),
  }),
});

module.exports = {
  createVehicleSchema,
  updateVehicleSchema,
  patchStatusSchema,
};
