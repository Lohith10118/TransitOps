const { z } = require('zod');

// Regex to validate date string format YYYY-MM-DD
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createDriverSchema = z.object({
  body: z.object({
    user_id: z.string().uuid('Invalid user ID format').nullable().optional(),
    full_name: z.string()
      .min(2, 'Full name must be at least 2 characters long')
      .max(100, 'Full name cannot exceed 100 characters'),
    license_number: z.string()
      .min(5, 'License number must be at least 5 characters long')
      .max(50, 'License number cannot exceed 50 characters'),
    license_expiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .refine((dateStr) => {
        const date = new Date(dateStr);
        return !isNaN(date.getTime());
      }, 'Invalid date value'),
    safety_score: z.number()
      .min(0, 'Safety score cannot be less than 0')
      .max(100, 'Safety score cannot exceed 100')
      .default(100.00),
  }),
});

const updateDriverSchema = z.object({
  body: z.object({
    user_id: z.string().uuid('Invalid user ID format').nullable().optional(),
    full_name: z.string().min(2).max(100).optional(),
    license_number: z.string().min(5).max(50).optional(),
    license_expiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .refine((dateStr) => {
        const date = new Date(dateStr);
        return !isNaN(date.getTime());
      }, 'Invalid date value')
      .optional(),
    safety_score: z.number().min(0).max(100).optional(),
  }),
});

const patchDriverStatusSchema = z.object({
  body: z.object({
    status: z.enum(['Available', 'On Trip', 'Off Duty', 'Suspended'], {
      errorMap: () => ({ message: 'Status must be Available, On Trip, Off Duty, or Suspended' }),
    }),
  }),
});

module.exports = {
  createDriverSchema,
  updateDriverSchema,
  patchDriverStatusSchema,
};
