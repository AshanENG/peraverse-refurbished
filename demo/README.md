# Phase C local demonstration

Use only on a private workstation. The original organizer API issues JWTs using bcrypt login, but the UI uses a localStorage flag and many original reads are unauthenticated. Do not expose either service. Both application connections default to read-only transactions in demo mode. Administration, feedback writes and registration are outside this demo.

## Start

Use Node 24.22.3, npm 11.19.1 and a disposable PostgreSQL database as described in [Phase B](../docs/TEST-REPORT.md). From the repository root, run `npm ci --ignore-scripts --no-audit --no-fund` in each of the root and two backend directories if dependencies are missing. In each backend copy .env.example to .env on first setup only. Use identical local DB settings and a fresh database password, set a fresh JWT_SECRET for the organizer, and keep DEMO_MODE=true. The original .env files must never be used.

With PostgreSQL listening on 127.0.0.1:55432 and an empty peraverse_demo database owned by pv_demo, run:

```sh
node demo/run.cjs reset
npm run build
```

Reset **replaces the pv_synthetic schema** in this dedicated database. The scoped schema in schema.sql was derived from backend/events/sql/Thisen_script.sql without the database commands. Do not run the upstream scripts. Building names and capacities follow the archive, with blank names labeled by ID. Events, exhibits, visits and the organizer identity are fictional.

Start these processes separately from the repository root:

```sh
(cd backend/unified-backend && npm start)
(cd backend/events && npm start)
npm run dev -- --strictPort
```

Use http://localhost:5173 for the frontend origin. Keep the original two servers on 5000 and 3036. For different ports configure VITE_EVENTS_API_URL, VITE_UNIFIED_BACKEND_URL and the events service's EVENT_API_BASE_URL (organizer origin). Restart Vite after configuration changes.

## Demonstrate

1. From /events open Campus Robotics.
2. In /map search for robotics, select Computer Engineering and choose Navigate. The starting point is simulated at the archive's fallback coordinates. This uses the original graph and routing algorithm.
3. In /crowd-management choose Drawing Office 2. The simulator provides a noon snapshot on the local database day. Refresh the synthetic day after midnight. The event schedule uses the same date with event status relative to the current clock.
4. In another tab open /dashboard/overview. Log in with the local-only fixture **demo@example.invalid** and **DemoOnly-227**. The default building is B13. Get Data refreshes after a scenario change.
5. Run `node demo/run.cjs peak`, allow one polling cycle (10 seconds by default), then refresh the overview. Return with `node demo/run.cjs normal`. These commands regenerate only synthetic attendance tables, leaving the schedule and organizer intact.

| Scenario | Campus occupancy | B13 active | B13 visits including exits |
|---|---:|---:|---:|
| Normal | 831 | 62 | 66 |
| Peak | 2595 | 182 | 186 |

These numbers are synthetic. Scenarios are independent replays, not successive historical periods. Four early visitors return at B13. Their earlier stays lasted 25 minutes. No GPS, physical tracking, camera inference or historical participant data is needed. The simulator writes entry/exit records and derived aggregates transactionally. The original organizer queries calculate dashboard metrics. The events service uses its PostgreSQL cache instead of external QR requests. The organizer's read-only crowd and history routes serve controls and half-hour samples. Prediction and random fallback controls were removed from this local flow.

Run `node demo/check.cjs` for API and socket checks and `python scripts/phase-c.py` for Chromium interactions with Playwright. Run serially because both change scenarios and restore normal. Run against an isolated demo only.
