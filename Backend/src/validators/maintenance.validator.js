const { z } = require('zod');

const createMaintenanceSchema = z.object({
  body: z.object({
    vehicle_id: z.string().uuid('Invalid vehicle ID format'),
    description: z.string().min(5, 'Description must be at least 5 characters long').max(1000),
  }),
});

const completeMaintenanceSchema = z.object({
  body: z.object({
    cost: z.number().nonnegative('Cost cannot be a negative value'),
  }),
});

module.exports = {
  createMaintenanceSchema,
  completeMaintenanceSchema,
};
