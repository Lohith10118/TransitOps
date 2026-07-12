const { z } = require('zod');

const createMaintenanceSchema = z.object({
  body: z.object({
    vehicleId: z.string().uuid('Invalid vehicle ID format').optional(),
    vehicle_id: z.string().uuid('Invalid vehicle ID format').optional(),
    
    type: z.string().min(2).max(100).optional(),
    description: z.string().min(2).optional(),
    
    cost: z.number().nonnegative('Cost cannot be negative').default(0),
    notes: z.string().max(500).optional().default(''),
  }).refine((data) => {
    return (data.vehicleId || data.vehicle_id) && (data.type || data.description);
  }, { message: 'Must provide vehicle ID and maintenance description or type' }),
});

module.exports = {
  createMaintenanceSchema,
};
