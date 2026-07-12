import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { logger } from './config/logger';
import errorHandler from './middlewares/errorHandler';
import { sendSuccess } from './utils/response';
import { NotFoundError } from './utils/AppError';

dotenv.config();

const app = express();

// 1. Basic Security Headers
app.use(helmet());

// 2. Cross-Origin Resource Sharing
app.use(cors({
  origin: '*', // For a hackathon, allow all. In production, restrict.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Request Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Rate Limiting to prevent brute force
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per window
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// 5. Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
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

// 6. API Health Check Route
app.get('/api/health', (req: Request, res: Response) => {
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

// 7. Route registration placeholder
// Routes will be registered here in subsequent phases

// 8. 404 Route handler for unregistered paths
app.use('*', (req: Request, res: Response, next: NextFunction) => {
  next(new NotFoundError(`Resource path '${req.originalUrl}' does not exist on this server`));
});

// 9. Centralized Error Handler (Must be registered last)
app.use(errorHandler);

export default app;
