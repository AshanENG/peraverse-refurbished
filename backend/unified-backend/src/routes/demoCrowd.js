// Local read-only adapter for the original crowd controls.
const router = require("express").Router();
const pool = require("../config/database");

router.get("/crowd", async (req, res) => {
  const { rows } = await pool.query(`
    SELECT building_id AS "buildingId", building_name AS "buildingName",
           current_crowd AS "currentCount", building_capacity AS capacity,
           status_timestamp AS timestamp
    FROM buildings JOIN current_status USING (building_id)
    ORDER BY substring(building_id from 2)::int`);
  res.json(rows);
});

router.get("/building-history/:name", async (req, res) => {
  const { rows } = await pool.query(
    `
    SELECT to_char(t, 'HH24:MI') AS timestamp, count(l.log_id)::int AS current_count
    FROM buildings b
    CROSS JOIN generate_series(CURRENT_DATE + time '09:00', CURRENT_DATE + time '12:00',
                               interval '30 minutes') t
    LEFT JOIN entry_exit_log l ON l.building_id = b.building_id
      AND l.entry_time <= t AND (l.exit_time IS NULL OR l.exit_time > t)
    WHERE b.building_name = $1 GROUP BY t ORDER BY t`,
    [req.params.name],
  );
  res.json(rows);
});

const estimate = require("../services/demoEstimate");
router.get("/estimates", async (req, res) => {
  const { rows } = await pool.query(`
 WITH series AS (
 SELECT b.building_id,t,count(l.log_id)::int AS n FROM buildings b
 CROSS JOIN generate_series(current_date+time '09:00',current_date+time '12:00',interval '5 minutes') t
 LEFT JOIN entry_exit_log l ON l.building_id=b.building_id AND l.entry_time<=t AND (l.exit_time IS NULL OR l.exit_time>t)
 GROUP BY b.building_id,t)
 SELECT building_id,building_name,building_capacity,array_agg(n ORDER BY t) AS samples
 FROM series JOIN buildings USING(building_id) GROUP BY building_id,building_name,building_capacity
 ORDER BY substring(building_id from 2)::int`);
  res.json(
    rows.map((r) => ({
      ...r,
      current: r.samples.at(-1),
      estimate: estimate(r.samples),
    })),
  );
});
module.exports = router;
