-- Rebuild the synthetic day from the same identities on every run.
TRUNCATE entry_exit_log, daily_visitor_counts, current_status RESTART IDENTITY;
WITH occupancy AS (
  SELECT building_id, floor(building_capacity *
    (CASE WHEN current_setting('demo.scenario') = 'peak' OR (building_id='B13' AND current_setting('demo.scenario')='crowded') THEN 0.82 ELSE 0.22 END
      + (substring(building_id from 2)::int % 5) * 0.03))::int AS active
  FROM buildings
)
INSERT INTO entry_exit_log(visitor_id, building_id, entry_time, exit_time)
SELECT 'demo-' || building_id || '-' || n, building_id,
       CURRENT_DATE + time '11:00' + (n % 30) * interval '1 minute', NULL::timestamp
FROM occupancy CROSS JOIN LATERAL generate_series(1,active) n
UNION ALL
SELECT 'demo-' || building_id || '-' || n, building_id,
       CURRENT_DATE + time '09:00', CURRENT_DATE + time '09:25'
FROM occupancy CROSS JOIN LATERAL generate_series(1,least(active,4)) n;

INSERT INTO entry_exit_log(visitor_id,building_id,entry_time,exit_time)
SELECT 'wave-'||n,'B13',CURRENT_DATE+time '11:35',
 CASE WHEN current_setting('demo.scenario')='departures' THEN CURRENT_DATE+time '11:55' END
FROM generate_series(1,10) n WHERE current_setting('demo.scenario') IN ('arrivals','departures');

DELETE FROM interested_events WHERE user_id LIKE 'demo-%';
INSERT INTO interested_events(user_id,event_id)
SELECT l.visitor_id,e.event_id FROM entry_exit_log l JOIN events e USING(building_id)
WHERE current_setting('demo.scenario')='participation' AND exit_time IS NULL
 AND l.visitor_id LIKE 'demo-%' AND e.start_time<=CURRENT_DATE+time '12:00'
 AND e.end_time>CURRENT_DATE+time '12:00' ORDER BY l.visitor_id LIMIT 12;

INSERT INTO daily_visitor_counts(building_id,visit_date,total_visitors,unique_visitors)
SELECT building_id, CURRENT_DATE, count(*), count(DISTINCT visitor_id)
FROM entry_exit_log GROUP BY building_id;

INSERT INTO current_status(building_id,current_crowd,status_timestamp)
SELECT b.building_id, count(l.log_id), CURRENT_DATE + time '12:00'
FROM buildings b LEFT JOIN entry_exit_log l ON b.building_id=l.building_id AND l.exit_time IS NULL
GROUP BY b.building_id;
