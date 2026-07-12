const { Pool } = require('pg');
const { logger } = require('./logger');
require('dotenv').config();

const poolConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: parseInt(process.env.DB_MAX_CONNECTIONS || '20', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

// Override config if connection string exists
if (process.env.DATABASE_URL) {
  poolConfig.connectionString = process.env.DATABASE_URL;
}

if (process.env.DB_SSL === 'true' || (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost') && !process.env.DATABASE_URL.includes('127.0.0.1'))) {
  poolConfig.ssl = { rejectUnauthorized: false };
}

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  logger.debug('Database pool established a new connection');
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle database client', err);
});

const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug({ text, duration, rows: res.rowCount }, 'Executed query');
    return res;
  } catch (error) {
    logger.error({ text, error }, 'Database query execution failure');
    throw error;
  }
};

const getClient = async () => {
  const client = await pool.connect();
  return client;
};

const checkDbConnection = async () => {
  try {
    await query('SELECT 1');
    logger.info('Database connection established successfully');
    return true;
  } catch (error) {
    logger.error('Database connection failed to initialize', error);
    return false;
  }
};

module.exports = {
  pool,
  query,
  getClient,
  checkDbConnection,
};
