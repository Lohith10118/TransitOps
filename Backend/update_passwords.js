require('dotenv').config();
const { Client } = require('pg');

async function updatePasswords() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    await client.query("UPDATE users SET password_hash = '$2a$10$rSo2/cHKDvqb2GR2pOX3Ce.CsJe5eC0dkLCbbOL0BVugvayrX1HCO'");
    console.log('Successfully updated all user passwords in the DB!');
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

updatePasswords();
