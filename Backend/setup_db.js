require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function setup() {
  const dbUrl = process.env.DATABASE_URL;
  let client;

  if (dbUrl) {
    console.log('Connecting using DATABASE_URL...');
    client = new Client({
      connectionString: dbUrl,
      ssl: {
        rejectUnauthorized: false
      }
    });
  }

  try {
    await client.connect();
    console.log('Connected to the database successfully.');

    console.log('Applying schema...');
    const schema = fs.readFileSync(path.join(__dirname, 'database/schema.sql'), 'utf8');
    await client.query(schema);
    
    console.log('Applying seed data...');
    const seed = fs.readFileSync(path.join(__dirname, 'database/seed.sql'), 'utf8');
    await client.query(seed);
    
    console.log('Schema and seed applied successfully!');
  } catch (e) {
    console.error('\nERROR:', e.message);
  } finally {
    await client.end();
  }
}

setup();
