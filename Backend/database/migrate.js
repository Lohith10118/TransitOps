/**
 * Comprehensive safe migration for all tables.
 * Adds missing columns to vehicles, drivers, trips, maintenance_logs.
 * Safe to re-run — uses IF NOT EXISTS checks.
 * Run with: node database/migrate.js
 */
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' || (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost'))
    ? { rejectUnauthorized: false }
    : false,
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Running comprehensive schema migration...\n');

    await client.query(`
      DO $m$
      BEGIN

        -- ===== VEHICLES TABLE =====
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicles' AND column_name='type') THEN
          ALTER TABLE vehicles ADD COLUMN type VARCHAR(50) NOT NULL DEFAULT 'Van';
          RAISE NOTICE '[vehicles] Added: type';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicles' AND column_name='fuel_type') THEN
          ALTER TABLE vehicles ADD COLUMN fuel_type VARCHAR(50) NOT NULL DEFAULT 'Diesel';
          RAISE NOTICE '[vehicles] Added: fuel_type';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicles' AND column_name='region') THEN
          ALTER TABLE vehicles ADD COLUMN region VARCHAR(100) NOT NULL DEFAULT 'Hyderabad';
          RAISE NOTICE '[vehicles] Added: region';
        END IF;

        -- ===== DRIVERS TABLE =====
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='drivers' AND column_name='license_category') THEN
          ALTER TABLE drivers ADD COLUMN license_category VARCHAR(20) NOT NULL DEFAULT 'LMV';
          RAISE NOTICE '[drivers] Added: license_category';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='drivers' AND column_name='contact') THEN
          ALTER TABLE drivers ADD COLUMN contact VARCHAR(20) NOT NULL DEFAULT '';
          RAISE NOTICE '[drivers] Added: contact';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='drivers' AND column_name='safety_score') THEN
          ALTER TABLE drivers ADD COLUMN safety_score NUMERIC(5,2) NOT NULL DEFAULT 100.00;
          RAISE NOTICE '[drivers] Added: safety_score';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='drivers' AND column_name='is_deleted') THEN
          ALTER TABLE drivers ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE;
          RAISE NOTICE '[drivers] Added: is_deleted';
        END IF;

        -- ===== MAINTENANCE_LOGS TABLE =====
        -- Add type column (schema uses type, old seed used description)
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='maintenance_logs' AND column_name='type') THEN
          ALTER TABLE maintenance_logs ADD COLUMN type VARCHAR(100) NOT NULL DEFAULT 'General Maintenance';
          RAISE NOTICE '[maintenance_logs] Added: type';
        END IF;

        -- Add notes column
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='maintenance_logs' AND column_name='notes') THEN
          ALTER TABLE maintenance_logs ADD COLUMN notes TEXT;
          -- If description column exists, copy its data to notes
          IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='maintenance_logs' AND column_name='description') THEN
            UPDATE maintenance_logs SET notes = description;
            RAISE NOTICE '[maintenance_logs] Copied description → notes';
          END IF;
          RAISE NOTICE '[maintenance_logs] Added: notes';
        END IF;

        -- Add started_at if missing (some versions used created_at)
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='maintenance_logs' AND column_name='started_at') THEN
          ALTER TABLE maintenance_logs ADD COLUMN started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
          RAISE NOTICE '[maintenance_logs] Added: started_at';
        END IF;

        -- Fix status check constraint — old seed used 'Active', schema uses 'Open'
        -- Drop old constraint if it exists, normalize data, then re-add
        ALTER TABLE maintenance_logs DROP CONSTRAINT IF EXISTS maintenance_logs_status_check;
        UPDATE maintenance_logs SET status = 'Open'   WHERE status NOT IN ('Open', 'Closed');
        ALTER TABLE maintenance_logs ADD CONSTRAINT maintenance_logs_status_check CHECK (status IN ('Open', 'Closed'));
        RAISE NOTICE '[maintenance_logs] Normalized status values and re-applied constraint';

        -- ===== TRIPS TABLE =====
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='trips' AND column_name='cancelled_at') THEN
          ALTER TABLE trips ADD COLUMN cancelled_at TIMESTAMP;
          RAISE NOTICE '[trips] Added: cancelled_at';
        END IF;

      END $m$;
    `);

    console.log('\n✅ Migration completed successfully!\n');

    // Verify all tables
    for (const tbl of ['vehicles', 'drivers', 'maintenance_logs', 'trips']) {
      const r = await client.query(
        `SELECT column_name, data_type FROM information_schema.columns WHERE table_name=$1 ORDER BY ordinal_position`,
        [tbl]
      );
      console.log(`\n--- ${tbl} (${r.rows.length} columns) ---`);
      console.table(r.rows);
    }
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
