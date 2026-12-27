# Final local verification

The tested UI is commit 8cfdd77. On December 27, 2026 the cloud computer had no running PostgreSQL process. The existing private data directory recovered after the prior session ended. Starting the local PostgreSQL binaries reported a stale PID warning and completed recovery. The application was tested against the fresh synthetic schema. No historical database, QR service or external email was used.

## Reproduce in a dedicated local environment

Follow [database and environment setup](../../demo/README.md). Keep PostgreSQL limited to loopback. Use the three checked-in lockfiles and the application versions from [the API log](api.log.txt). The existing installations from Phase B were reused. From the root, with PostgreSQL running, execute these commands in order, keeping each server in a separate terminal.

```sh
node demo/run.cjs reset
npm run build
(cd backend/unified-backend && node src/index.js)
(cd backend/events && node index.js)
node_modules/.bin/vite preview --port 5173 --host 127.0.0.1 --strictPort
```

Use http://localhost:5173 for the browser. The local production preview serves the built files. No deployment is involved.

Run checks sequentially because the tests control a shared synthetic day. Reset replaces the pv_synthetic schema in peraverse_demo. The scripts require Linux, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264. The capture command replaces the local files under showcase/phase-e. Keep the originals if repeating on another date.

```sh
node demo/run.cjs reset
node demo/check.cjs
node demo/run.cjs reset
python scripts/phase-d.py
python scripts/phase-e.py
```

[Build diagnostics](build.log.txt) include the existing mixed static/dynamic import and large bundle warnings. [Browser checks](responsive.log.txt) cover error recovery, screen widths and phone navigation. The 503 responses injected by the test are temporary and deliberate. [API checks](api.log.txt) include the original database probe, run with DATABASE_URL directed only at the local instance. There were no original organizer Jest test files in the snapshot.

## Known report failure

GET /api/export/attendance/csv/1 and GET /api/export/attendance/pdf/1 each returned HTTP 500 with the body “Export file not found”. The archive's [CSV](../../backend/unified-backend/src/services/attendanceUsageCSV.js) and [PDF](../../backend/unified-backend/src/services/attendanceUsagePDF.js) implementations return filenames without writing content. The controller checks whether the file exists. A resolved port mismatch is insufficient to restore report generation. No synthetic file was substituted or represented as an export.
