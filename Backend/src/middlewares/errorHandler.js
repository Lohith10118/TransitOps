const { AppError } = require('../utils/AppError');
const { sendError } = require('../utils/response');
const { logger } = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors = undefined;

  // Log detailed error
  logger.error({
    path: req.path,
    method: req.method,
    error: {
      message: err.message,
      stack: err.stack,
      ...err,
    },
  }, 'Request pipeline error');

  // 1. AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  }
  // 2. Zod validation errors
  else if (err.name === 'ZodError' || (err.issues && Array.isArray(err.issues))) {
    statusCode = 400;
    message = 'Validation Failed';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  }
  // 3. JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }
  // 4. Postgres constraints errors
  else if (err.code) {
    if (err.code === '23505') {
      statusCode = 409;
      message = 'A resource with this identifier already exists';
      if (err.detail) {
        message = err.detail;
      }
    } else if (err.code === '23503') {
      statusCode = 400;
      message = 'Referenced resource does not exist';
      if (err.detail) {
        message = err.detail;
      }
    } else if (err.code === '23514') {
      statusCode = 400;
      message = 'Input data violates system safety constraints';
      if (err.constraint) {
        message = `Constraint violation: ${err.constraint}`;
      }
    }
  }

  const isProduction = process.env.NODE_ENV === 'production';
  if (statusCode === 500 && isProduction) {
    message = 'An unexpected error occurred. Please contact system administration.';
    errors = undefined;
  }

  sendError(res, message, errors, statusCode);
};

module.exports = { errorHandler };
