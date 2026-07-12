const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const runSql = async () => {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Error: Please provide a SQL file path as an argument. Example: node database/run-sql.js database/schema.sql');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`Error: File not found at ${absolutePath}`);
    process.exit(1);
  }

  console.log(`Reading SQL script from: ${absolutePath}`);
  const sql = fs.readFileSync(absolutePath, 'utf8');

  // Setup client database configuration
  const poolConfig = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    max: 1, // Single connection is fine for migrations
  };

  if (process.env.DATABASE_URL) {
    poolConfig.connectionString = process.env.DATABASE_URL;
  }

  if (process.env.DB_SSL === 'true' || (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost'))) {
    poolConfig.ssl = { rejectUnauthorized: false };
  }

  const pool = new Pool(poolConfig);

  try {
    console.log('Connecting to PostgreSQL database...');
    const client = await pool.connect();
    console.log('Executing SQL script...');
    await client.query(sql);
    console.log('SQL script executed successfully!');
    client.release();
  } catch (error) {
    console.error('SQL Execution failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runSql();
