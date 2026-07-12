const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createExpenseSchema = z.object({
  body: z.object({
    vehicleId: z.string().uuid('Invalid vehicle ID format').nullable().optional(),
    vehicle_id: z.string().uuid('Invalid vehicle ID format').nullable().optional(),
    
    tripId: z.string().uuid('Invalid trip ID format').nullable().optional(),
    trip_id: z.string().uuid('Invalid trip ID format').nullable().optional(),
    
    maintenanceLogId: z.string().uuid('Invalid maintenance log ID format').nullable().optional(),
    maintenance_log_id: z.string().uuid('Invalid maintenance log ID format').nullable().optional(),
    
    type: z.enum(['Fuel', 'Toll', 'Parking', 'Maintenance', 'Permit', 'Other'], {
      errorMap: () => ({ message: 'Expense type must be Fuel, Toll, Parking, Maintenance, Permit, or Other' }),
    }),
    amount: z.number().positive('Expense amount must be a positive value'),
    description: z.string().max(500).optional().default(''),
    
    date: z.string().regex(dateRegex, 'Expense date must be in YYYY-MM-DD format').optional(),
    expense_date: z.string().regex(dateRegex, 'Expense date must be in YYYY-MM-DD format').optional(),
  }),
});

module.exports = {
  createExpenseSchema,
};
