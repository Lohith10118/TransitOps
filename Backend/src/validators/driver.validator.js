const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createDriverSchema = z.object({
  body: z.object({
    user_id: z.string().uuid().nullable().optional(),
    
    name: z.string().min(2).max(100).optional(),
    full_name: z.string().min(2).max(100).optional(),
    
    licenseNo: z.string().min(5).max(50).optional(),
    license_number: z.string().min(5).max(50).optional(),
    
    licenseCategory: z.enum(['LMV', 'HMV']).optional(),
    license_category: z.enum(['LMV', 'HMV']).optional(),
    
    licenseExpiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .optional(),
    license_expiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .optional(),
      
    contact: z.string().max(20).optional().default(''),
    
    safetyScore: z.number().min(0).max(100).optional(),
    safety_score: z.number().min(0).max(100).optional(),
  }).refine((data) => {
    return (data.name || data.full_name) && 
           (data.licenseNo || data.license_number) && 
           (data.licenseExpiry || data.license_expiry);
  }, { message: 'Must provide full name, license number, and license expiry' }),
});

const updateDriverSchema = z.object({
  body: z.object({
    user_id: z.string().uuid().nullable().optional(),
    
    name: z.string().min(2).max(100).optional(),
    full_name: z.string().min(2).max(100).optional(),
    
    licenseNo: z.string().min(5).max(50).optional(),
    license_number: z.string().min(5).max(50).optional(),
    
    licenseCategory: z.enum(['LMV', 'HMV']).optional(),
    license_category: z.enum(['LMV', 'HMV']).optional(),
    
    licenseExpiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .optional(),
    license_expiry: z.string()
      .regex(dateRegex, 'License expiry must be in YYYY-MM-DD format')
      .optional(),
      
    contact: z.string().max(20).optional(),
    
    safetyScore: z.number().min(0).max(100).optional(),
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
