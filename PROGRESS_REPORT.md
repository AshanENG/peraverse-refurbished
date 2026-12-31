> Historical A–F snapshot at 99ac1d2. For the superseding G–J outcomes see [Final handoff](FINAL_HANDOFF.md) and [Technical report](FINAL_TECHNICAL_REPORT.md).

# PeraVerse refurbishment progress report

**27 December 2026 UTC · Private review · Phase F paused for final review**

The minimum local showcase works. The app uses the original frontend and both November servers with a replacement PostgreSQL schema and clearly labeled fictional traffic. The primary unresolved functional defect is attendance export. Public redistribution remains uncleared. No feature development, UI changes, deployment or merge occurred during this review.

## 1. Position against the plan

[Master plan](MASTER_PLAN.md) §§1, 4–11, [technical audit](TECHNICAL_AUDIT.md) and [backlog](IMPLEMENTATION_BACKLOG.md) define scope. The plan's unchecked tracker and the backlog's pre-execution header predate the implementation. The estimates below use actual artifacts and recorded outcomes. They measure scoped deliverables, not production readiness or hours consumed. Gates A through D were approved in the conversation. Final publication approval is outstanding.

| Phase | Estimate | Evidence and qualification |
|---|---:|---|
| A · Historical audit | 100% | Three pinned revisions, dependency matrix, route inventory and I01–I10 in the technical audit. No proof of the precise exhibition deployment. |
| B · Isolated execution | 100% | B01–03. Sanitized baseline, lockfile installs, isolated startups, [failure log](docs/TEST-REPORT.md) and five initial captures. The task included recording failures. |
| C · Essential integration | 95% | C01–05. Reset, independent APIs, login, events, routing and shared occupancy work. [Scenario](demo/README.md) and [checks](docs/phase-e/api.log.txt) demonstrate the priority path. Secondary interfaces remain partial. |
| D · Scoped UI repairs | 100% | D01. Gate D approved. [Review evidence](docs/gate-d/) and responsive checks cover priority screens. No comprehensive accessibility certification. |
| E · Verification and evidence | 100% | E01–02. [Test record](docs/phase-e/) and [nine captures plus video](showcase/phase-e/). Verification completed with two failed export endpoints. |
| F · Documentation and delivery | 90% | F01 delivered. F02 media and private drafts exist. Final owner review and any release decision remain open. |

## 2. Feature inventory and technical findings

| Area | Working in the private demo | Partial, failed or pending |
|---|---|---|
| Visitor | Branded home, archived video with poster, event list, Campus Robotics details, navigation, loading, error and retry states | Interests are read-only. Visitor signup, account management, feedback writes, memories and notifications are outside the verified path. |
| Navigation | Original SVG, pan/zoom, building lookup, robotics search, destination selection and socket route from simulated coordinates | No live location or field validation. Other routes and every building were not individually navigated. |
| Crowd | Occupancy map, controls, building selection, refreshed popups, history, half-hour samples and polling | Synthetic snapshots only. Live QR, forecasting and production ingestion unverified. |
| Organizer | Local fixture login, overview filters, refresh, visitor and check-in metrics, duration and repeat visits | Drilldowns, permission enforcement, organizer CRUD, building management and event administration unverified. Building creation unsupported. CSV and PDF failed. |
| UI | Phone navigation, responsive map and filters, legible demo labels, accessible controls and recovery after failed reads | No redesign. Full keyboard, assistive technology and cross-browser coverage pending. |
| Operations | Dedicated database reset, normal and peak scenarios, repeatable browser and API checks | No production deployment, operational monitoring, performance qualification or security sign-off. |

### Disposition of the original audit

| ID | Finding after restoration |
|---|---|
| I01 | Export widget uses the organizer origin instead of port 5005. Both generators still return filenames without creating files. |
| I02 | Organizer calls use the mounted /api/organizers prefix. Write operations untested. |
| I03 | Events HTTP and Socket.IO share one listener. Search uses the named async function. SVG readiness and route updates tested. |
| I04 | Local heatmap uses the database cache and normalized fields. External QR response compatibility remains untested. |
| I05 | Demo controls and history use the same attendance data as the overview. Random fallback and prediction removed from this flow. |
| I06 | Later string building IDs and capacities drive the demo. Legacy integer schema and external QR schema were not migrated. |
| I07 | Existing building field adapter and SVG mapping retained. B20 maps through b20 to graph node 92. |
| I08 | Visitor reads work on 3036. Duplicate event ownership and dormant synchronization paths remain unresolved for writes. |
| I09 | Building creation remains unsupported by the archive. |
| I10 | Original credentials excluded, remote integrations isolated and demo reads constrained. Browser auth, permissive reads and redistribution require separate release review. |

## 3. Architecture, data and simulation

[Historical diagrams](docs/ARCHITECTURE-2025.md) and [restoration notes](docs/RESTORATION-2026.md) distinguish original team integration work from later repairs.

- **September 2025 reference** `029acec` had a proxy, organizer gateway and separate auth, organizer, event, building, analytics and export components alongside visitor, map/socket and heatmap services. This is historical evidence. The local run does not launch that topology.
- **October and November** already consolidated services. The university snapshot of 18 November, `a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e`, is the restoration baseline. The exact deployed revision and original physical database layout remain unknown.
- **Preserved** React 19, TypeScript, Vite 7, branding, assets, Leaflet, charts, original SVG graph and routing logic, two Express 5 applications, REST and Socket.IO contracts, organizer bcrypt/JWT flow and analytics queries.
- **Repaired boundaries** Configurable API origins, corrected route prefixes, shared HTTP/socket listener, search and ID mappings, cache reads, organizer crowd/history endpoints, TypeScript fixes and selective UI repairs. Events on 3036 serves visitor events, SVG, search, routing and heatmap. It reads building information from the organizer on 5000, which owns login, buildings, analytics and exports.
- **Replacement storage** Both services use loopback PostgreSQL on 55432, database `peraverse_demo`, schema `pv_synthetic`. [Scoped SQL](demo/schema.sql) derives from Thisen_script.sql. It keeps 34 campus building IDs and capacities. Exhibits, events, organizer, entry/exit logs and aggregates are fictional. App connections default to read-only transactions in demo mode. The scenario script writes separately.
- **Hardware and external boundaries** A deterministic attendance script feeds the cache and analytics at the database boundary. Map navigation uses a simulated starting point. No separate hardware emulator, physical QR scanner, RFID reader, CCTV inference, kiosk or standalone mobile app was restored. Direct Supabase and QR targets are inactive locally. Nodemailer uses JSON transport. No real messages or historical participants are required.

## 4. Runtime and reproduction

At review start the processes were down. I restarted the existing temporary PostgreSQL instance, both Node services and the existing production preview without resetting the database. At **18:51 UTC** all 19 GET requests below returned **200**. The database was in normal mode with 34 buildings, campus occupancy 831, B13 visits 66 and active check-ins 62. These loopback URLs work inside the running workspace. Processes and temporary database files may disappear after a session restart.

| Origin | Paths checked |
|---|---|
| [Browser](http://localhost:5173/) | /, /map, /events, /events/1, /crowd-management, /dashboard/overview |
| [Visitor API](http://127.0.0.1:3036/maps/health) | /maps/health, /heatmap/health, /map, /api/search?query=robotics, /api/events, /api/events/1, /heatmap/map-data |
| [Organizer API](http://127.0.0.1:5000/) | /, /api/buildings, /api/crowd, /api/building-history/Drawing%20Office%202, /api/analytics/total-visitors?buildingId=B13, /api/analytics/total-checkins?buildingId=B13 |

The frontend requests used 127.0.0.1. Use localhost in a browser for the expected origin. HTTP success confirms SPA delivery only. Rendering and authenticated actions were tested separately in Phase E.

### Starting a fresh private demo

Use Node 24.22.3 and npm 11.19.1 as tested. Follow [database setup](docs/TEST-REPORT.md) and [demo setup and fictional login](demo/README.md). Start a dedicated loopback PostgreSQL instance with an empty peraverse_demo owned by pv_demo. In each backend copy .env.example to ignored .env once. Use matching fresh database settings, a fresh organizer JWT secret and DEMO_MODE=true. Never reuse original configuration. The existing workspace used temporary standalone PostgreSQL 19 beta binaries with ICU library links because Docker access failed and system PostgreSQL was absent. The workspace-only helper is `bash /tmp/pvpg/start` when that cluster exists and is stopped.

From the repository root, install missing dependencies once and initialize only a disposable demo. **Reset replaces the entire pv_synthetic schema.** Skip reset to retain an existing scenario.

```sh
npm ci --ignore-scripts --no-audit --no-fund
(cd backend/events && npm ci --ignore-scripts --no-audit --no-fund)
(cd backend/unified-backend && npm ci --ignore-scripts --no-audit --no-fund)
node demo/run.cjs reset
npm run build
```

Run each server in a separate terminal from the root.

```sh
(cd backend/unified-backend && node src/index.js)
(cd backend/events && node index.js)
node_modules/.bin/vite preview --port 5173 --host 127.0.0.1 --strictPort
```

For development use `npm run dev -- --strictPort` in place of preview. Open Events, select Campus Robotics, search robotics on the map and navigate to Computer Engineering. Compare Drawing Office 2 with the logged-in overview. Run `node demo/run.cjs peak`, wait one polling cycle (10 seconds), then use Get Data. Restore with `node demo/run.cjs normal`. Both commands refresh synthetic attendance only. Refresh the demo day after midnight. Keep services private because the UI uses a localStorage flag and several original reads lack authentication.

## 5. Tests actually executed

The only application tests repeated during this audit were the read-only GET checks above. The following results come from the earlier execution logs. The Phase E build tested UI revision `8cfdd77`. Later commits added evidence and documentation.

| Run | Result | Observed outcome |
|---|---|---|
| [B startup](docs/TEST-REPORT.md) | PARTIAL | Three installs, Vite, both API health checks and SVG succeeded. Full build failed with 12 TypeScript errors. Empty database reads failed. Search threw a TypeError, socket polling returned 404 and crowd/history routes were missing. |
| [C browser and build](docs/phase-c/) | PASS | Repaired build and priority Chromium flow completed. Scenario returned to normal. |
| [E production build](docs/phase-e/build.log.txt) | PASS with warnings | npm run build completed. Mixed imports and large chunks remain. |
| [E database and API](docs/phase-e/api.log.txt) | PASS for priority reads | Original dbtest.js connected with a module-type warning. Two resets yielded 34 buildings and 831 active. node demo/check.cjs returned 18 route coordinates for B20 and consistent occupancy across buildings. |
| E scenario | PASS | Normal → peak → normal campus totals 831 → 2,595 → 831. B13 capacity 200, active 62 → 182 → 62 across heatmap, history and overview. Visits including exits 66 → 186 → 66. Normal fixture includes four returning visitors and 25-minute completed stays. These are independent noon replays. |
| [E responsive checks](docs/phase-e/responsive.log.txt) | PASS | scripts/phase-d.py tested six routes at 390, 768 and 1440 pixels, visitor menu, search reset, Back, organizer drawer and recovery from deliberately injected 503 responses. |
| [E browser capture](docs/phase-e/capture.log.txt) | PASS | scripts/phase-e.py exercised visitor and organizer paths in Chromium. Valid demo login opened the overview. Invalid login returned 401 in the API test. |
| E attendance exports | FAIL | GET /api/export/attendance/csv/1 and /api/export/attendance/pdf/1 on 5000 each returned 500 with “Export file not found”. No replacement reports were fabricated. |

**Not tested or unproven** Full admin CRUD, event sync, visitor registration, external auth and messaging, live hardware/location, production permissions, real datasets, sustained concurrency, non-Chromium browsers and clean installation on another machine. No original organizer Jest tests were found. No dependency vulnerability audit was performed. [Test instructions](docs/phase-e/README.md) explain sequential runs and evidence overwrites.

## 6. Evidence inventory

- [Phase B](showcase/phase-b/) contains five diagnostic screenshots. [Gate D](docs/gate-d/) contains twelve desktop and mobile review screenshots.
- [Final gallery](showcase/phase-e/) contains nine PNGs covering home, events, details, search, route, normal and peak crowd, and normal and peak overview. [Walkthrough](showcase/phase-e/walkthrough.mp4) is a silent 35-second H.264 recording at 1440 × 900. Two longer crowd images include below-fold content. Archived intro videos are original assets.
- [README](README.md), [provenance](docs/PROVENANCE.md), [historical architecture](docs/ARCHITECTURE-2025.md), [restoration changelog](docs/RESTORATION-2026.md), [case study](docs/INTEGRATION-CASE-STUDY.md), [private portfolio drafts](docs/PORTFOLIO-DRAFTS.md), demo instructions and phase logs document the work. Earlier pending-gate notes describe their recording dates.
- Separate workspace review copies PeraVerse-Review-v2.zip and PeraVerse-Offline.html exist in /workspace/shared outside Git. This audit did not repeat extraction on the recipient's device.

## 7. Git preservation and safety

At intake, **restore/demo** was clean with 275 tracked files, no upstream and tip `d86bd858a3c1a88274a5eb7998ef07618b067241`. Local work and remote main were at `295f1b58cb5020e7912a8778f2c5047f2649d70a`. The remote initially had only main. The local restoration-baseline tag points to e163c0d.

| Local commits in order | Work |
|---|---|
| e163c0d, e950795, b4d1f8e | Sanitized import, loopback restrictions, startup evidence |
| 0a67e21, 914c819, 65519a2, da7f457, cedee95, 3789d5c | Schema and scenario, API origins and login, socket and ID repairs, crowd integration, SVG and popup fixes, verification |
| a3a02e8, 318a824, 2acc2a9, 83fb3e7, 8cfdd77 | Responsive controls, overview, events and retry, poster, Gate D evidence |
| ea17dcc, d86bd85 | Phase E verification and media, architecture and delivery drafts |

**Private backup verified.** GitHub reported AshanENG/peraverse-refurbished private and writable. The separate [backup/refurbishment-20261227](https://github.com/AshanENG/peraverse-refurbished/tree/backup/refurbishment-20261227) branch starts from main with snapshot `d22f901c28830e4b33ba353bece15b65b720d1e8`. Git diff against d86bd85 was empty. Both have tree `d08dbb7e3c4dd7c0f1815d66efcb2003e1287248`. Remote lookup confirmed that snapshot and unchanged main. The 16 original restoration commits remain local because their author metadata includes a personal email. The backup uses neutral metadata. No upstream history import, tag push, force push, pull request or merge.

This report was the only new working file. The checked-out branch for the report is backup/refurbishment-20261227. Its follow-up documentation commit is identified in the delivery receipt. The original code snapshot remains independently addressable.

### Pre-commit review

- [Sanitization record](docs/PROVENANCE.md) accounts for 214 archive files less two environment files, incorrect metadata with contacts and two potentially sensitive SQL seed files. Three example environment files are tracked. Local configuration, dependencies, builds and database files stay outside the backup.
- Checked 299 text and 56 binary blob versions reachable from the original local tip for local secret matches, with text checks for credential patterns, email, phone and identifiers. Reviewed flagged lines, image metadata and media information. No live credential or participant dataset surfaced. A credential-like match was an error string. Fictional login details are intentional.
- Existing team identifiers in PROJECT_CONTEXT.md were already on private main. The footer contains institutional emergency numbers. Attribution and identifiable imagery remain private. Do not publish the repository or its history as-is. Automated screening cannot rule out every identifier or embedded secret.
- Gate A covers private preservation. No blanket redistribution license was found for team code or third-party assets. Confirm rights for source, logos, maps, photos and video, review attribution and identifiers, and check dependency licenses before any public copy. Public release also requires explicit final approval.

## 8. Minimum showcase and remaining effort

| Master plan §1 criterion | Evidence and remaining work |
|---|---|
| Reproducible launch | Met locally. Setup documented, services restarted and checked. Fresh-machine rehearsal recommended. |
| Visitor and organizer screens | Met. Browser evidence covers home, map, events, crowd and overview. |
| Genuine end-to-end interaction | Met. Search and socket routing use original servers. Scenario changes propagate through PostgreSQL and both APIs. |
| Repeatable scenario and reset | Met. Reset twice and normal/peak/normal verified. |
| Architecture and contribution boundaries | Met in historical diagrams, provenance and case study. |
| Four authentic captures | Met with nine final screenshots plus a recording. |
| Historical and simulated claims separated | Met in private drafts and gallery. Keep labels in any approved derivative. |
| No unsafe publication | Maintained by keeping the work private. Public clearance remains open. |

**No additional feature work is required for the local minimum.** The preferred original-UI and original-backend path works. Public hosting, exports and secondary administration are optional under the backlog.

1. Allow **15–30 minutes** for owner review of the walkthrough, attribution, simulation labels and case study. Record the final decision before any publication.
2. For a presentation, allow **10–20 minutes** to restart and rehearse in the prepared workspace, or **30–60 minutes** for a separate clean-machine rehearsal if dependencies are available. Preserve existing captures before rerunning media scripts.
3. If public sharing is requested later, budget **1–2 hours** for an initial privacy, licensing and security review, plus unknown time for permissions and remediation. Keep exports and other optional work paused pending a separate scope decision.

These are planning estimates. The eight-hour target is not a measured timesheet. The changelog records approximately 8, 9 and 11 active minutes for B, C and D respectively, excluding waits. Total elapsed effort across A–F cannot be reconstructed reliably.
