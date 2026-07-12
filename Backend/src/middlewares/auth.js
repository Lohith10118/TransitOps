const jwt = require('jsonwebtoken');
const { UnauthorizedError, ForbiddenError } = require('../utils/AppError');
const { logger } = require('../config/logger');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication token is missing or malformed');
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_transitops_hackathon';

    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
    logger.debug({ error }, 'Authentication check failed');
    if (error instanceof UnauthorizedError) {
      return next(error);
    }
    next(new UnauthorizedError('Invalid or expired authentication token'));
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('User context not found in request pipeline'));
    }

    const userRole = req.user.role;
    if (!allowedRoles.includes(userRole)) {
      logger.warn(
        { username: req.user.username, userRole, allowedRoles, path: req.path },
        'Access denied due to insufficient permissions'
      );
      return next(new ForbiddenError('You do not have permission to perform this action'));
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorizeRoles,
};
