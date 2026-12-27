const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  options: process.env.DEMO_MODE === 'true'
    ? '-c search_path=pv_synthetic -c default_transaction_read_only=on'
    : undefined,
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Database error:', err);
});

module.exports = pool;