const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    username: z.string()
      .min(3, 'Username must be at least 3 characters long')
      .max(50, 'Username cannot exceed 50 characters')
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain alphanumeric characters, underscores, and hyphens'),
    email: z.string()
      .email('Invalid email address')
      .max(100, 'Email cannot exceed 100 characters'),
    password: z.string()
      .min(6, 'Password must be at least 6 characters long')
      .max(50, 'Password cannot exceed 50 characters'),
    roleName: z.enum(['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'], {
      errorMap: () => ({ message: 'Invalid role selection. Must be fleet_manager, driver, safety_officer, or financial_analyst' }),
    }),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
};
