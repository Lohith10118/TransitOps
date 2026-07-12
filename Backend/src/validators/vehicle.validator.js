const { z } = require('zod');

const createVehicleSchema = z.object({
  body: z.object({
    registration_number: z.string()
      .min(3, 'Registration number must be at least 3 characters long')
      .max(20, 'Registration number cannot exceed 20 characters')
      .regex(/^[a-zA-Z0-9-]+$/, 'Registration number can only contain alphanumeric characters and hyphens'),
    model: z.string()
      .min(2, 'Model name must be at least 2 characters long')
      .max(100, 'Model name cannot exceed 100 characters'),
    capacity_kg: z.number().positive('Capacity must be a positive number'),
    odometer_km: z.number().nonnegative('Odometer reading cannot be negative').default(0),
    acquisition_cost: z.number().nonnegative('Acquisition cost cannot be negative'),
  }),
});

const updateVehicleSchema = z.object({
  body: z.object({
    registration_number: z.string()
      .min(3)
      .max(20)
      .regex(/^[a-zA-Z0-9-]+$/)
      .optional(),
    model: z.string().min(2).max(100).optional(),
    capacity_kg: z.number().positive().optional(),
    odometer_km: z.number().nonnegative().optional(),
    acquisition_cost: z.number().nonnegative().optional(),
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
