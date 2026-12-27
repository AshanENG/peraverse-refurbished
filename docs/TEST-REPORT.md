# Phase B — isolated startup

2026-12-25 UTC. Local development evidence only. No historical deployment inferred. See [provenance](PROVENANCE.md). No source SQL executed. Empty database failures establish dependencies, not defects in historical production.

## Reproduction

Linux x64, Git 2.56.1, Node 24.22.3, npm 11.19.1. Run `npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=1` at root, backend/events and backend/unified-backend independently. PASS (326, 322 and 494 packages respectively). Upstream lifecycle scripts skipped. No dependency upgrades. npm deprecation warnings for inflight and glob. No vulnerability audit performed.

Docker FAIL (permission denied at /var/run/docker.sock). No system psql or postgres. Used disposable standalone PostgreSQL binaries from @embedded-postgres/linux-x64@19.0.0-beta.20 outside project. Direct initdb FAIL (missing libicuuc.so.60), resolved by linking packaged libicu*.so.60.2 to matching .so.60 names. First socket bind FAIL (Operation not permitted), retried with loopback permission. Database PASS (authenticated CREATE DATABASE and original service connections). This beta runtime is for startup diagnostics only.

To repeat with a dedicated local PostgreSQL instance, create an empty peraverse_demo database owned by a fresh pv_demo role. Example commands from the temporary runtime directory, with native/bin on PATH and a private randomly generated password file pw:

```sh
initdb -D data -U pv_demo --auth=scram-sha-256 --pwfile=pw --locale=C -E UTF8
pg_ctl -D data -l pg.log -o "-h 127.0.0.1 -p 55432 -k $PWD" start
# Run CREATE DATABASE peraverse_demo; once from postgres using pg.
```

Copy each backend's .env.example to its own ignored .env. Set DB_PASSWORD to the generated local password and JWT_SECRET on organizer to a fresh random value. Keep frontend defaults. Never use upstream .env or cloud services. From separate terminals at repository root:

```sh
(cd backend/events && node index.js)
(cd backend/unified-backend && node src/index.js)
node node_modules/vite/bin/vite.js --strictPort
python scripts/phase-b.py
```

The last command uses Python Playwright and /usr/bin/chromium at 1440 × 900. Only run against the isolated empty demo. It replaces diagnostic captures under showcase/phase-b. Browser HTTP requests restricted to local hosts. No credentials entered.

## Checks

| Check | Result | Evidence |
|---|---|---|
| npm run build | FAIL | [12 TypeScript diagnostics](phase-b/build.log.txt), 11 unused declarations/imports and nested Interest arrays at authService.ts:86. tsc stopped before Vite. |
| Vite dev | PASS | Port 5173 GET / 200 |
| Events/maps/heatmap startup | PASS | Port 3036 GET /maps/health and /heatmap/health 200 |
| Organizer startup | PASS | Port 5000 GET / 200 |
| Map | PARTIAL | GET /map 200, 161063 bytes of SVG. /api/search?query=engineering 500 TypeError: searchDatabase is not a function (index.js:211 calls an ES module namespace). Building cache initialization also returned HTTP 500. |
| Socket.IO | FAIL | GET /socket.io/?EIO=4&transport=polling 404 on 3036. Socket server is separate from app.listen. |
| Events | FAIL | /api/events and /api/events/1 500, relation "events" does not exist |
| Heatmap | FAIL | /heatmap/map-data 500, relation "buildings" does not exist. No QR service at the local placeholder. Organizer /api/crowd and /api/building-history/B1 404. |
| Buildings | FAIL | /api/buildings 500, relation "buildings" does not exist |
| Analytics | FAIL | /api/analytics/total-visitors 400 without buildingId. With ?buildingId=B1, total-visitors, total-checkins, top3-buildings and visitors-per-building 500 missing buildings. avg-duration and repeat-visitors 500 missing entry_exit_log. |
| Auth, export, writes, simulator, responsive checks | NOT TESTED | Outside startup checks. No login bypass. |
| Standalone node_modules/.bin/vite build | PASS | [Bundle log](phase-b/vite.log.txt). Mixed import and chunk size warnings. This skips TypeScript validation. |

See [HTTP probe output](phase-b/http.log.txt). All response codes describe the sanitized baseline with loopback binding only.

## Original UI captures

These are diagnostic screenshots before visual changes. **Any crowd values and live labels are unverified historical UI fallback behavior. They do not represent real-time or exhibition attendance.**

* PASS [Home](../showcase/phase-b/home.png) rendered branding, navigation and hero.
* PARTIAL [Map](../showcase/phase-b/map.png) rendered the campus graphic. Search and routing remain blocked.
* FAIL [Events](../showcase/phase-b/events.png) displayed “Failed to fetch events”. No list or details.
* PARTIAL [Crowd](../showcase/phase-b/crowd-management.png) rendered controls with a live timestamp despite missing data sources. The original code includes random mock data.
* PARTIAL [Organizer](../showcase/phase-b/overview.png) showed the login form at /dashboard/overview. Authenticated overview NOT TESTED.

Chromium also reported `Cannot read properties of undefined (reading 'snappedAt')` on /map during repeat testing. The crowd screenshot includes “Live data fetch failed” (HTTP 500).

## Phase C — local integration checks

All numbers below are simulated. Run the tests serially per [demo instructions](../demo/README.md). No assertion about the exhibition deployment.

| Verification | Result | Evidence |
|---|---|---|
| node demo/run.cjs reset, peak, normal | PASS | 34 buildings with 831 → 2595 → 831 occupied places. Database date used for the synthetic day. |
| node demo/check.cjs | PASS | Four seeded events, Campus Robotics ID 1, B20 search match and 18 route coordinates ending at graph node 92. All 34 counts within capacity and matched across both services. B13 occupancy, final history sample and active check-ins 62 → 182 → 62. |
| Organizer login | PASS | Incorrect password returned 401. Original bcrypt login accepted the synthetic organizer. |
| Overview analytics | PASS | Six GETs returned 200. B13 normal had 66 visits, 62 still present, 4 repeat visitors and 25-minute mean completed duration. |
| Database isolation | PASS | SELECT current_schema(), current_setting('transaction_read_only') through both application pools returned pv_synthetic and on. This is a default setting, not a security boundary. |
| Initial browser run | FAIL | Map zoom triggered “Cannot read properties of null (reading 'classList')”. Fixed SVG initialization order before retest. Earlier exploratory check exposed a blank event title, fixed by accepting event_name. |
| Reports, administration, visitor auth, physical GPS, alerts, responsive coverage and other destinations | NOT TESTED | Outside priority flow. No production authentication or public deployment claim. |
| python scripts/phase-c.py after fix | PASS | [Chromium output](phase-c/browser.log.txt). 1440 × 900, local requests only. Homepage, events list to detail, robotics search and Navigate with three rendered path elements, login, heatmap polling through peak and updated overview. No observed page exceptions or HTTP errors. Returned to normal. |
| npm run build | PASS | [Final build](phase-c/build.log.txt). TypeScript and Vite exit 0. Chunk size and mixed static/dynamic import warnings remain. |

## Phase D — private visual review

December 26, 2026 UTC, Chromium in the Phase C environment. Used a fresh synthetic day and local HTTP requests. [Review the six desktop and phone screen pairs](gate-d/README.md). These initial viewport images are for Gate D only.

| Check | Result | Evidence |
|---|---|---|
| Initial 390 × 844 inspection | FAIL | Overview extended to 492 px and crowd controls to 500 px. Map overlay hid the source notice. Profile CSS displaced the desktop event Back link. |
| Updated 1440 × 900 and 390 × 844 layouts | PASS | Document width matched viewport on all six routes. Reviewed screenshots after resize. Map intentionally uses a fixed viewport. |
| Homepage media | PASS | A diagnostic frame exposed a gray background while the video loaded. Blocked the MP4 and verified the replacement campus poster decoded at width 2560. Restored the video and checked playback advanced beyond 0.6 seconds. |
| python scripts/phase-c.py | PASS | Homepage, event list to detail, map route, organizer login and occupancy polling. Simulated campus totals 831 → 2595 → 831. Normal traffic restored. The test now expects the read-only interest prompt to be absent. |
| First interaction test attempts | FAIL | A selector matched both desktop and mobile links. Used the visible link role. A single failed analytics request did not exercise the retry path during duplicate development mounts. Updated the test to hold the simulated failure until the alert appears. |
| Physical devices, other browsers, additional routes | NOT TESTED | Chromium viewport emulation only. |
| python scripts/phase-d.py | PASS | Six routes at 390, 768 and 1440 px. Phone menu, simulated HTTP 503 on events and overview, retry, empty search reset, event Back, B13 selection and organizer drawer verified. No uncaught page errors. |
| npm run build | PASS | TypeScript and Vite exit 0. Existing warnings for mixed imports and large chunks remain. |

## Phase E — December 27, 2026

[Reproduction and logs](phase-e/README.md) · [Captured screens and clip](../showcase/phase-e/README.md). Tested against the production build on loopback. Results apply to the local restoration only.

| Workflow | Result | Observed evidence |
|---|---|---|
| Launch and reset | PASS | PostgreSQL recovered the local data directory. Node 24.22.3, npm 11.19.1. Build completed. Two resets produced 34 buildings and 831 occupants. The original dbtest.js returned a database time with a module type warning. |
| Home | PASS | Original video advanced. Events and Map opened from the visitor navigation. |
| Map | PASS | Search for robotics, select Computer Engineering, Navigate. Three rendered route paths including markers. API returned 18 coordinates to node 92. |
| Events | PASS | List to /events/1 displayed Campus Robotics. Tested empty results, Back and retry. |
| Crowd | PASS | Current counts agreed across both services for all 34 buildings. Normal and peak histories ended at the expected B13 counts. |
| Overview | PASS | B13 active check-ins 62 → 182 → 62. The final refresh verified recovery after the capture. |
| Reporting | FAIL | Both attendance day 1 downloads returned 500, Export file not found. No report is included. |
| Demo organizer auth | PASS | Wrong password rejected with 401. Fixture login opened the overview. Visitor signup, production access control and session expiry NOT TESTED. |
| Responsive | PASS | Six routes at 390, 768 and 1440 pixels. Browser width checks, phone menu, dashboard drawer, and retry succeeded. [Representative responsive views](gate-d/README.md). Physical devices NOT TESTED. |
| Capture | PASS | Nine original PNGs and silent H.264 recording. [Capture log](phase-e/capture.log.txt) and [media probe](phase-e/media.log.txt). No uncaught page errors or HTTP failures in the capture flow. |

Other report formats, write operations, additional destinations, hardware and external integrations were not tested. No original organizer Jest suite was available.
