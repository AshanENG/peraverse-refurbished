# Phase R2 verification · private synthetic rehearsal
30 December 2026 UTC · AshanENG/peraverse-refurbished · restore/phase-r2-validation

## Environment and controls
Initial remote 66b15a02d62ff10e5adb456f85bcfa8455b0a289. Clean local J checkout c9968e5 left in place. Isolated R2 Git worktree. Application correction f381206a82525059de52f9d19b97205ef14cb92b. Main recording and test harness aadce894219608cff105724b617caca26a337064. Final application and pan test 18ebec3d596610e4d28a4880e1e0c5acaafa0909. Documentation and media follow separately. The initial and final builds used the same three cached dependency trees as J, with npm ls --depth=0 passing in each. No fresh dependency installation or clean-machine claim.

Linux, Node 24.22.3, npm 11.19.1, Vite 7.3.8, Python 3.12.14, Playwright 1.62.0, Debian Chromium 156.0.8078.79, Playwright FFmpeg 1011, system FFmpeg and ffprobe 7.1.5, pdftotext 25.03.0, PostgreSQL 19.0 embedded Linux binaries. Chromium launch, short WebM recording, complete FFmpeg decode and local SQL query succeeded. The default sandbox denied local sockets. Authorized local execution allowed the cluster, servers and browser. No Actions, paid infrastructure or external application services.

A newly initialized SCRAM cluster used a unique temporary data directory, 127.0.0.1 port 55432, private Unix socket directory and newly generated ignored configuration. Checked data_directory, server address and port and zero other client connections before creating pv_demo and peraverse_demo. The old local cluster was never started. Synthetic reset, graph-init and graph-check yielded revision 1 and occupancy 831. Graph backup moved outside the worktree. HTTP 200 at 5173 /, 3036 /api/venues and 5000 /api/buildings. Tests ran sequentially. Browser inputs and sessions stayed local.

## Test ledger
See [execution extracts](phase-r2-results.txt) and [visual evidence](PHASE-R2-ASSET-INDEX.md). Final primary suites produced 14 H groups, three L groups, three W groups and one earlier showcase journey, all passing. The model, path and live routing matrices contributed 33, 26 and 37 cases respectively. A further four viewport pan checks and one forced reconnect passed. No outstanding failed tests. M01–M05 overlap these counts. Each row specifies the starting condition, action and acceptance check. Groups contain multiple assertions. Repeat takes do not increase counts.

| ID | Setup, action and expected result | Observed outcome | Status |
|---|---|---|---|
| P01 | Seed JSON, execute Node model and venue tests, expect valid edits and rejection of invalid inputs | 33 cases succeeded | PASS |
| P02 | Traverse seed with equal weights from 0, expect 23 paths and 3 isolates | 26 cases succeeded | PASS |
| P03 | Build production frontend and inspect service readiness | Baseline and corrected builds passed. Vite warns about mixed imports of buildingData and large chunks | PASS |
| L01 | Clean synthetic accounts, read and write graph across five session states | Anonymous, visitor and revoked denied, approved reader forbidden, admin allowed. Direct dashboard UI also denied restricted roles | PASS |
| L02 | Seeded admin, add, move, link, bend, unlink and remove a node, change assignments and replay traffic | Round trip preserved tables. Conflict and invalid dependency edits rejected | PASS |
| L03 | Create an event at B13, move to B20 through 5000, query 3036 and delete | Updated key and search visible, then 404 | PASS |
| W01 | Campus Robotics listing, click Navigate, wait for b20 and sheet, request directions separately | Computer Engineering selected with no search, node 92 with 18 route coordinates, line and endpoint visible | PASS |
| W02 | Open graph, nudge point, create attached 98, move, link to 1, edit bend, unlink, remove, save B20 change and reverse | Graph restored. Editor and visitor reached 93 then 92. Real replies contained 25 then 18 coordinates | PASS |
| W03 | Open event detail, legacy Workshop, E.O.E., mobile Library, reload, invalid B99 and Back | Reached 92, 38, 81 and 95. Invalid link showed error, Back restored selection | PASS |
| M01 | Save B20 at 93, run normal and peak, restart all application services without reseeding, test then restore | Direct SQL confirmed 98/105, 23/34 and 93. Revision 31 survived restart. Normal retained edit, restoration routed to 92. Restored DB revision 1 as 33 and graph-reset created 34 | PASS |
| M02 | Reader and visitor restrictions, Design recommendation, move Robotics via organizer UI to B6, check stale link and click changed detail | Recommendation reached B13/20, old link refused, B6 reached 15. Original B20 restored. Manual search covered by prior showcase suite | PASS |
| M03 | Exercise Library at 390×844, 768×1024, 1366×768 and 1920×1080. Try unassigned B17, repeated and malformed keys, ambiguous Workshop label, retry, concurrent save, pan, zoom and socket loss | Endpoints clear search, no horizontal document overflow, unsafe routes blocked, stale edit 409, occupied node refused. Forced live socket closure reconnected to 92. Pan and zoom exercised on desktop editor and visitor map at all four sizes | PASS |
| M04 | Reset disposable fixture for previous integration and browser suites. Compare existing expected analytics and report behavior | 14 H groups and one showcase journey passed, including visitor, reader, event CRUD, feedback, heatmap, B20 downloads, CSV content and PDF extraction. No observed J regression | PASS |
| M05 | Record new takes, inspect frames and dimensions, decode and verify checksums | See [media index](PHASE-R2-ASSET-INDEX.md) | PASS |
| S01 | Send actual Socket.IO requests against all 34 public venue keys and three isolated nodes, compare seed geometry and path edges | 23 matched endpoints, 11 explicitly unavailable, 3 disconnected. 37 cases | PASS |

## Failures found during review
- The initial admin capture showed the SVG obscuring graph markers. A dedicated non-interactive Leaflet background pane at z-index 350 now sits below paths. The capture harness checks the pane and at least 203 graph paths. Visual review confirmed the correction.
- Library's endpoint was partially behind the search input at 390 pixels. Route fitting now reserves space below the measured field. A first 1366 check sampled an unfinished SVG transition. Tests now wait for the transform to settle and still require the marker below the entire field. Visual evidence covers all four sizes.
- The old harness rejected the requested r2-take prefix and recorded portrait content inside a landscape frame. Fresh run directories accept both naming schemes and portrait capture now uses its own resolution. Earlier phase evidence remains untouched.

- The four-width pan probe reproduced unintended inline SVG selections after dragging. At 390 pixels the selection switched to b30, at larger widths to b23. The SVG handler now checks Leaflet dragging.moved(). The final regression verifies an actual zoom increase, center change, all three route paths, retained b20 highlight, a nontrivial line and no replacement sheet. A normal click still uses the existing selection handler.

## Revision coverage
The first take, M01 and supplemental checks used progressively corrected versions. The clean admin and visitor takes followed the pane and search fixes. The later pan guard affects pointer drags only. The production build, 59 Node cases, all four primary suites, live socket matrix, reconnect and the four-width pan probe were rerun on 18ebec3. M01 restart across the two rendering revisions, UI role matrix, event reassignment and ambiguous-link retry were separate acceptance checks. They were not counted again as new tests. The full final graph was compared to the initial snapshot by stable key. The primary application code does not change after 18ebec3.

## Boundaries
No physical GPS, on-campus distance verification, production topology, concurrent load testing, other browsers or real devices. The socket test closed an upgraded connection and forwarded real traffic. A prolonged full-host outage was not tested. Browser monitoring included page errors, console errors and HTTP failures during W01–03. Expected denial responses were exercised separately. Historical hardware, cloud providers and personal data were excluded. M01 restarts the application processes with the database running. No database disaster recovery claim. See [handoff and commands](../PHASE-R2-HANDOFF.md).
