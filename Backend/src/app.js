const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { logger } = require('./config/logger');
const { errorHandler } = require('./middlewares/errorHandler');
const { sendSuccess } = require('./utils/response');
const { NotFoundError } = require('./utils/AppError');
require('dotenv').config();

const app = express();

// 1. Basic Security Headers
app.use(helmet());

// 2. Cross-Origin Resource Sharing
app.use(require('cors')({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Request Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// 5. Request logging
app.use((req, res, next) => {
  logger.info({ method: req.method, url: req.url, ip: req.ip }, 'Incoming request');
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(
      { method: req.method, url: req.url, statusCode: res.statusCode, duration },
      'Request completed'
    );
  });
  next();
});

// 6. Health Check Route
app.get('/api/health', (req, res) => {
  return sendSuccess(
    res,
    {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      status: 'UP',
    },
    'TransitOps API Health check success'
  );
});

// 7. Route registration
const authRoutes = require('./routes/auth.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const driverRoutes = require('./routes/driver.routes');
const maintenanceRoutes = require('./routes/maintenance.routes');
const fuelRoutes = require('./routes/fuel.routes');
const expenseRoutes = require('./routes/expense.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const tripRoutes = require('./routes/trip.routes');

const asyncHandler = require('./utils/asyncHandler');
const authController = require('./controllers/auth.controller');
app.post('/api/login', asyncHandler(authController.login));
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/fuel', fuelRoutes);
app.use('/api/fuel-logs', fuelRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/dashboard-stats', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/trips', tripRoutes);

// Mock Fuel Prices for Frontend UI Rates
let fuelPrices = { petrol: 105, diesel: 95 };
app.get('/api/fuel-prices', (req, res) => {
  res.json({ success: true, data: fuelPrices });
});
app.post('/api/fuel-prices', (req, res) => {
  fuelPrices = req.body;
  res.json({ success: true, data: fuelPrices });
});

// Mock route for trips to prevent 404 on frontend dashboard
app.get('/api/trips', (req, res) => {
  res.json({ success: true, data: [] });
});

// 8. 404 Route handler
app.use('*', (req, res, next) => {
  next(new NotFoundError(`Resource path '${req.originalUrl}' does not exist on this server`));
});

// 9. Centralized Error Handler (Must be registered last)
app.use(errorHandler);

module.exports = app;
