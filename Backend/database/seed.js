/**
 * Runs seed.sql against the live Render database.
 * Safe to re-run — uses ON CONFLICT DO UPDATE/NOTHING.
 * Run with: node database/seed.js
 */
require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' || (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost'))
    ? { rejectUnauthorized: false }
    : false,
});

async function runSeed() {
  const sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
  const client = await pool.connect();
  try {
    console.log('Running seed script against live DB...');
    await client.query(sql);
    console.log('✅ Seed completed successfully!');

    // Quick verification
    const v = await client.query('SELECT COUNT(*) FROM vehicles');
    const d = await client.query('SELECT COUNT(*) FROM drivers');
    const t = await client.query('SELECT COUNT(*) FROM trips');
    const m = await client.query('SELECT COUNT(*) FROM maintenance_logs');
    console.log(`\nData counts:`);
    console.table([
      { table: 'vehicles',          count: v.rows[0].count },
      { table: 'drivers',           count: d.rows[0].count },
      { table: 'trips',             count: t.rows[0].count },
      { table: 'maintenance_logs',  count: m.rows[0].count },
    ]);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runSeed();
