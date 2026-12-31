# Private rehearsal and deployment boundaries

## Environment

Use Linux, Bash, curl, Node 24.22.3 and npm 11.19.1. Supply an isolated PostgreSQL server with gen_random_uuid, PL/pgSQL and generated columns. This workspace used the existing embedded Linux PostgreSQL 19 beta on loopback, with the ICU packaging workaround in [Phase B](TEST-REPORT.md). A stable supported PostgreSQL version is preferred for future rehearsals and has not been independently qualified. Docker access was unavailable. The Bash launcher keeps the original process boundaries.

Start PostgreSQL with listen_addresses restricted to 127.0.0.1, port 55432, UTC and password authentication. From an authorized local PostgreSQL administration shell create a dedicated login and database once. Use interactive password entry.

```sh
createuser -h 127.0.0.1 -p 55432 -P pv_demo
createdb -h 127.0.0.1 -p 55432 -O pv_demo peraverse_demo
```

From the project root install each locked tree. Copy the examples only if absent.

```sh
for dir in . backend/events backend/unified-backend; do
  (cd "$dir" && npm ci --ignore-scripts --no-audit --no-fund) || exit 1
done
for dir in backend/events backend/unified-backend; do
  test -e "$dir/.env" || cp "$dir/.env.example" "$dir/.env"
  chmod 600 "$dir/.env"
done
```

Set DB_PASSWORD in both ignored files. Generate a fresh JWT_SECRET with `openssl rand -hex 32` for the unified host. Leave DEMO_MODE=true, DB_HOST=127.0.0.1, DB_PORT=55432, DB_NAME=peraverse_demo and DB_USER=pv_demo. Clear unrelated DB, PGSERVICE and DATABASE_URL environment overrides. Never use archived SQL, cloud credentials or a real participant database.

```sh
node demo/run.cjs reset
npm run build
bash demo/start.sh
```

Reset explicitly replaces pv_synthetic including accounts and changes. Skip it for a warm restart. The launcher expects the database and build to exist, starts 5000 before 3036, then starts the preview. Stop with Ctrl+C. For troubleshooting use three terminals, each starting at the root.

```sh
(cd backend/unified-backend && TZ=UTC node src/index.js)
(cd backend/events && TZ=UTC node index.js)
node_modules/.bin/vite preview --host 127.0.0.1 --port 5173 --strictPort
```

Check http://localhost:5173, http://localhost:5000/api/buildings, http://localhost:3036/maps/health and http://localhost:3036/heatmap/map-data. Expect 34 sites in a freshly initialized database. Follow the [scenario guide](../demo/README.md). Use fictional input only. Sign out and reset before another audience.

## Troubleshooting

- Login rejected after reset or approval changes requires a fresh login. Use the exact localhost browser origin. A visitor token has no admin rights.
- Unexpected empty dates require checking UTC across database and services. Reset to refresh the schedule after midnight. Scenario commands rebuild attendance for today.
- Missing relations indicate a skipped reset or wrong connection. Check port availability before restarting. Never remove database lock files manually.
- A stale chart may need Get Data or a polling interval. Search depends on the organizer buildings endpoint. Map navigation also requires the Socket.IO connection.
- CSV and PDF are HTTP attachments. Confirm an approved session, Day 1 and browser download permission. No output folder is needed.
- The temporary cluster and its helper are machine-specific. They are excluded from Git and the review archive.

## Hosting considerations only

No deployment was made. For future private hosting, serve the Vite dist with SPA fallback, proxy the two APIs separately with WebSocket upgrades, use TLS, private PostgreSQL networking and least-privilege roles, and supply secrets through managed storage. Configure VITE_EVENTS_API_URL and VITE_UNIFIED_BACKEND_URL before building. EVENT_API_BASE_URL is the organizer origin consumed by 3036. FRONTEND_ORIGIN sets the events CORS origin. Update the organizer allowlist and socket origin together. Loopback guards intentionally prevent direct use of this build against remote services. Hosting would need a separately reviewed configuration, identity and authorization design, rate limits, dependency review and asset clearance. Do not expose Vite preview or the demo credentials publicly.
