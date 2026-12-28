// Run from the repository root. Use the same locked drivers as the organizer.
const fs = require('node:fs');
const path = require('node:path');
const load = require('node:module').createRequire(path.resolve(__dirname, '../backend/unified-backend/package.json'));
const { Client } = load('pg');
const config = load('dotenv').parse(fs.readFileSync(path.join(__dirname, '../backend/unified-backend/.env')));
const sql = name => fs.readFileSync(path.join(__dirname, name + '.sql'), 'utf8');
const action = process.argv[2];
if (!['reset', 'normal', 'peak', 'crowded', 'arrivals', 'departures', 'participation'].includes(action)) throw Error('Unknown scenario');
if (config.DB_HOST !== '127.0.0.1' || config.DB_NAME !== 'peraverse_demo' ||
    config.DB_USER !== 'pv_demo' || !config.DB_PASSWORD) throw Error('Expected isolated demo settings');
const db = new Client({ host: config.DB_HOST, port: config.DB_PORT, user: config.DB_USER,
  password: config.DB_PASSWORD, database: config.DB_NAME });

async function run() {
  await db.connect();
  try {
    await db.query('BEGIN');
    await db.query('SET LOCAL search_path = pv_synthetic');
    if (action === 'reset') {
      await db.query('DROP SCHEMA IF EXISTS pv_synthetic CASCADE; CREATE SCHEMA pv_synthetic');
      await db.query(sql('schema'));
      const hash = await load('bcrypt').hash('DemoOnly-227', 10);
      await db.query(`INSERT INTO organizer(organizer_name,fname,lname,email,password_hash,status,is_admin)
        VALUES ('Exhibition Demo','Demo','Organizer','demo@example.invalid',$1,'approved',true)`, [hash]);
    }
    await db.query("SELECT set_config('demo.scenario',$1,true)", [action === 'reset' ? 'normal' : action]);
    await db.query(sql('traffic'));
    const result = await db.query('SELECT count(*) AS buildings, sum(current_crowd) AS occupancy FROM current_status');
    await db.query('COMMIT');
    console.log(action, result.rows[0]);
  } finally {
    await db.end(); // Closing also rolls back an interrupted transaction.
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
