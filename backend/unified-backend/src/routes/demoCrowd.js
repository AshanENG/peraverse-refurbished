// Local read-only adapter for the original crowd controls.
const router = require('express').Router();
const pool = require('../config/database');

router.get('/crowd', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT building_id AS "buildingId", building_name AS "buildingName",
           current_crowd AS "currentCount", building_capacity AS capacity,
           status_timestamp AS timestamp
    FROM buildings JOIN current_status USING (building_id)
    ORDER BY substring(building_id from 2)::int`);
  res.json(rows);
});

router.get('/building-history/:name', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT to_char(t, 'HH24:MI') AS timestamp, count(l.log_id)::int AS current_count
    FROM buildings b
    CROSS JOIN generate_series(CURRENT_DATE + time '09:00', CURRENT_DATE + time '12:00',
                               interval '30 minutes') t
    LEFT JOIN entry_exit_log l ON l.building_id = b.building_id
      AND l.entry_time <= t AND (l.exit_time IS NULL OR l.exit_time > t)
    WHERE b.building_name = $1 GROUP BY t ORDER BY t`, [req.params.name]);
  res.json(rows);
});

module.exports = router;
