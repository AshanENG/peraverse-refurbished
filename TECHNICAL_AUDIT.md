# PeraVerse — Phase A technical audit

**Date:** 25 Dec 2026  
**Status:** Static source and repository audit complete for priority scope; runtime and old service availability NOT tested. Read-only GitHub connector access. No repository created, no code changed, no credentials used.

## 1. Method and source comparison

Pinned complete recursive Git trees of three snapshots; compared blob hashes, not just names. Read 145 selected source/SQL files in university archive, 145 retrieved successfully; inspected 11 component repository trees, selected source files and seven historical PRs. File counts exclude directory tree entries. No claim of exhaustive line-by-line review of all ecosystem files.

| Snapshot | Commit | Blobs | Role |
|---|---|---:|---|
| Thisen2002/final_code | 029acecedda8f6e81888a896a6fe1183c55367c9 | 319 | Pre-exhibition architecture evidence |
| Thisen2002/2yp_experiment | 0d5430247a04a7229de06f9ed5c3fae1b28b5b73 | 213 | Later integration and PR history |
| cepdnaclk/e21-CO227-Peraverse-integration | a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e | 214 | Proposed restoration baseline |

September vs archive by identical paths: 88 same, 41 changed, 190 removed, 85 added. Experiment vs archive: 213 identical, 0 changed/removed, one added (data/index.json, with incorrect unrelated description). Do not describe the November archive as the verified exhibition deployment. Exact runtime provider unknown; user recollection is cloud, possibly Vercel/AWS.

## 2. Original and later architecture

### September candidate (historical, documented rather than live-verified)

```mermaid
flowchart TD
    UI[React UI / static dist] --> GW[Unified Express proxy 8080]
    GW --> AG[Organizer API gateway: 5000 default / 5500 proxy target]
    GW --> EV[Events 3036]
    GW --> HM[Heatmap 3897]
    GW --> MP[Map 3001 and Socket.IO]
    GW --> AUTH[Auth 5004]
    AG --> DS[Organizer services: 5001/5002/5003/5004 and additional analytics/export variants]
    DS --> PG[(PostgreSQL)]
    EV --> PG
    HM --> HDB[(Heatmap database)]
```

Historical [unified gateway implementation](https://github.com/Thisen2002/final_code/blob/029acecedda8f6e81888a896a6fe1183c55367c9/unified-server.js) lines 15–108; [gateway default](https://github.com/Thisen2002/final_code/blob/main/backend/Organizer_Dashboard-main/backend/api-gateway/src/index.js) line 9; [deployment notes](https://github.com/Thisen2002/final_code/blob/main/PRODUCTION_DEPLOYMENT.md), [service runbook](https://github.com/Thisen2002/final_code/blob/main/UNIFIED_SERVER_README.md), [PM2 config](https://github.com/Thisen2002/final_code/blob/main/ecosystem.config.cjs), [DB script](https://github.com/Thisen2002/final_code/blob/main/init-databases.bat).

There are backend and backend-new dashboard variants; historical source contains seven service families plus additional alert functionality. Guides describe production proxy/HTTPS/PM2 but do not prove cloud provider or exact deployed process graph. The proxy can serve compiled frontend dist. Separate dashboard gateway configurations and prefixes are real evidence of integration complexity.

### November restoration baseline

```mermaid
flowchart TD
    UI[React 19 / Vite 7 web UI] --> E[Events + maps + heatmap: expected 3036]
    UI --> U[Unified organizer API: default 5000]
    UI --> S[Visitor signup Supabase client]
    E --> U
    E --> DB1[(PostgreSQL events / buildings / status)]
    U --> DB2[(PostgreSQL organizer / attendance / analytics)]
    E --> Q[QR occupancy upstream Supabase BUILDING]
    U --> MAIL[Organizer approval email]
```

Data nodes indicate logical service requirements, not proof of separate physical DB servers. Use the chosen snapshot's actual architecture, not the full historical mesh as a new implementation target. Keep original React routing and the two existing Node/Express services. Both backend trees have lockfiles; root has package-lock.json; frontend React Router 7, Tailwind, Leaflet, Chart.js/Recharts. Events uses Express 5, PG, Supabase JS, Socket.IO; organizer uses Express 5, PG, JWT, bcrypt and report libraries. Root Vite defaults 5173. The archive includes no root compose/start script and current organizer tests directory is absent despite Jest scripts. Node 24 and npm 11 are present in the investigation workspace; docker and psql commands absent. Codex environment may differ: check there before installation.

## 3. Strong historical evidence (and meaning)

| Evidence | Observed | Interpretation and limits |
|---|---|---|
| [Historical deployment guide](https://github.com/Thisen2002/final_code/blob/main/PRODUCTION_DEPLOYMENT.md) | Explains approval email URLs using localhost and gateway-based resolution | Specific documented deployment issue and proposed fix, not proof of live success |
| Historical gateway files above | 8080 entrypoint proxies dashboard to 5500; dashboard defaults to 5000 | Real configuration discrepancy, unless overridden; fits user recollection of port problems |
| [PR 1](https://github.com/Thisen2002/2yp_experiment/pull/1), Oct 19 | 7 changed files, heatmap changes, sync documentation and schema addition | Iterative data integration/recovery |
| [PR 2](https://github.com/Thisen2002/2yp_experiment/pull/2), Oct 19 | 16 files, new visitor/entry-exit/daily-count controllers/routes and SQL edits | Integrated data/analytics surface evolution; not proof tests passed |
| [PR 3](https://github.com/Thisen2002/2yp_experiment/pull/3), Oct 26 | 34 files, UI plus API/auth/events/heatmap backend changes | Cross-layer stabilization |
| [PR 4](https://github.com/Thisen2002/2yp_experiment/pull/4), Oct 27 | 5 files, feedback, event detail and map search/building API changes | Interaction fixes across multiple modules |
| [PR 6](https://github.com/Thisen2002/2yp_experiment/pull/6), Oct 28 | 33 files, removes independent maps/heatmap directories, adds notification and memories routes | Concrete consolidation history |
| [PR 7](https://github.com/Thisen2002/2yp_experiment/pull/7), Oct 29 | 16 files, signup/profile implementation | Another contributor's component integration |
| [PR 8](https://github.com/Thisen2002/2yp_experiment/pull/8), Oct 29 | 153 changed files; removes historical organizer subtree | Final repository restructuring; not claim of deployment |
| User interview (Dec 25 2026) | Frontend and backend integration; early compatibility achieved by communication; final API, port and deployment issues; cloud recollection uncertain provider | Personal recollection corroborating broad story; label as such |

PR dates are after EngEx. Never imply these October fixes happened before or during the September event.

## 4. Static defects and conflicts to resolve

Source paths refer to the November archive at pinned commit unless noted. Reproduce each in Phase B; no runtime claims yet.

| ID | Severity | Evidence | Proposed limited fix / verification |
|---|---|---|---|
| I01 | High | `src/pages/Dashboard/components/ExportWidget.tsx:47` targets 5005; `backend/unified-backend/src/index.js:44` mounts export at /api/export on default 5000. Separate analytics repo's export service indeed defaulted 5005. | Configure same consolidated base URL; test one CSV/PDF. Historical port drift, not proven original failure. |
| I02 | High | `src/pages/Dashboard/OrgMngPage.tsx:27,49,68` calls /organizers without /api; `OrgMngWidget.tsx` uses /api/organizers; backend index:39 mounts /api/organizers. | Centralize URL config and fix route prefix; smoke test list/detail with demo organizer. |
| I03 | High | `backend/events/index.js:100` starts app.listen, later :130–133 creates separate HTTP server and attaches Socket.IO; :216–218 server.listen commented. `src/pages/Maps/map_module.js:46` connects to 3036. | Start a single HTTP server with Express+Socket.IO attached; verify route-update; fallback to genuine search/map if routing remains broken. |
| I04 | High | `backend/events/heatmap/heatmap.js:60,84–88,97–126,130–141` cache emits building_name/current_crowd; upstream emits Build_Name/total_count. `src/pages/Heatmap/SvgHeatmap.jsx:238–255` recognizes building_name/name and count/current_crowd, not upstream fields. | Normalize upstream/cache shapes in a compatible adapter; test identical counts for two paths. |
| I05 | High | `src/pages/Heatmap/CrowdManagement.tsx:231–236` displays text implying real database data but calls generateMockData; :240–251 fetches history with random fallback. `utils/api.js:7,14` expects /api/crowd and /api/building-history but organizer route mounts do not expose these paths. | Replace uncontrolled random behavior with deterministic demo source, or clearly label it and provide adapter that meets original contract; ensure displayed data provenance. |
| I06 | High | `backend/events/sql/script.sql:19–27` legacy Building has integer ID/zone; `Thisen_script.sql:61–65` buildings uses VARCHAR IDs and capacity; QR schema has text ID and total_count; `BuildingsWidget.tsx:7,94–95` explicitly changed to strings like B1. | Use later schema and explicit canonical string IDs; preserve upstream source mapping; test map/heatmap/dashboard use same IDs. |
| I07 | Medium | `backend/events/maps/search.js:8,44–51` fetches unified backend building data and maps snake_case keys to older building_ID shape; contains static mappings/defaults. | Preserve original adapter, configure host, test correspondence between search IDs and SVG/map data; avoid redesign. |
| I08 | Medium | `backend/events/sql/fetchAndSyncEvents.js:14` requests /events/ while newer organizer backend mounts /api/events. The visitor and organizer service both expose event routes. | Decide which service owns event writes for the demo based on real query/data flow; do not run sync script against old external DB; normalize endpoint if needed. |
| I09 | Medium | `BuildingsWidget.tsx:170–174` explicitly marks creating new buildings unsupported; create controller section commented. | Do not spend sprint implementing new CRUD; demonstrate available operations, mark unsupported. |
| I10 | High (public release) | Tracked .env files; hardcoded credential-like values; `src/pages/signup/backend/authService.ts` uses SHA-256 in browser and direct table operations. | No original credentials; sanitize, use demo-only auth or properly configured replacement, restrict network; no public release until reviewed. |

Other observations: README empty, metadata describes PeraMorphiq incorrectly, tests absent from current organizer tree. `ExportWidget.tsx:14–15` derives time range from Sep 23 2025 to current date; ensure demo uses fixed exhibition date range rather than hundreds of days. The snapshot contains genuine map SVG/assets and an intro MP4; rights must be checked before republication.

## 5. Component repository comparison

Exact-content overlap (matching source/SQL blob hashes, including different paths; counts are matching component file occurrences, not attribution percentages). Component repos may contain copies of integrated working trees and generic files, so matching files prove shared content, not authorship or merge direction.

| Component repo | Archive matches | September matches | Signal |
|---|---:|---:|---|
| e21-co227-Heat_map | 54 | 185 | Large shared integration tree |
| e21-co227-PeraVerse-Heatmap-Predictive-Analysis | 26 | 94 | Older shared service variants |
| e21-co227-PeraVerse-Organizer-Dashboard-Core-Backend | 50 | 121 | Shared UI/dashboard sections |
| e21-co227-PeraVerse-Organizer-Dashboard-Analytics-Backend | 4 | 52 | Separate analytics services and SQL |
| e21-co227-Interactive-Exhibition-Map-Peraverse | 47 | 188 | Shared map/integration tree |
| e21-co227-PeraVerse-Event-Details-Page | 4 | 6 | Modal, event card, board and feedback UI match |
| e21-co227-PeraVerse-Event-List-Page | 0 | 0 | Independently structured content; no exact file matches |
| QR, YOLO, RFID and registration repos | 0 | 0 | Separate upstream systems; integrate by contract, not source cloning |

Concrete interface evidence:
- [QR schema](https://github.com/cepdnaclk/e21-co227-QR-AI-Entry-Exit-Tracking-System/blob/main/supabase/schema/tables.sql): BUILDING (building_id text, total_count bigint, Build_Name) and EntryExitLog. This directly matches the later heatmap's Supabase /BUILDING source shape.
- [YOLO FastAPI](https://github.com/cepdnaclk/e21-co227-Smart-Crowd-Monitoring-System-Using-Yolo-And-Deepsort/blob/main/app/api.py): /crowd and /crowd/history, PG count/timestamp data. No direct evidence later integrated UI actually consumes that precise API; do not restore video inference.
- [Organizer export original](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Analytics-Backend/blob/main/Analytics/Backend/backend-new/services/export-service/src/index.js): port 5005, matching stale UI reference.
- [Organizer core original DB](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Core-Backend/blob/main/backend/backend/db/script.sql): Zone, Building, Exhibits, Organizer, Events, etc.; differs from archive's later string-ID tables.
- [RFID schema](https://github.com/cepdnaclk/e21-co227-RFID-Hardware-and-Tag-Lifecycle/blob/main/infra/db/schema.sql) and [registration schema](https://github.com/cepdnaclk/e21-co227-Registration-Portal/blob/main/Database/schema.sql) share member/registration/log/RFID concepts; no need to bring those databases up for web demo. Preserve data contract only as required.

Historical evidence assets: separate map/heatmap repositories contain timestamped September pre-event generated PDF reports; registration includes test-report PDFs. Their contents/metrics have not been read, and they may contain personal data; inspect/sanitize before use. No authentic original screenshots verified.

## 6. Priority route/service matrix

| Screen | Contract | Dependency and plan |
|---|---|---|
| / homepage | Static UI, navigation | Original assets; boot first |
| /map | events /map, /api/search; unified /api/buildings; Socket.IO position-update / route-update | Map SVG/path graph/coordinates/assets, building IDs; fix I03/I07; search is minimum |
| /events/* | events /api/events, /api/events/:id, ratings/interested | events/categories/ratings; seed and render list/details |
| /crowd-management | events /heatmap/map-data, frontend /api/crowd, /api/building-history/:name | QR source or normalized PG simulator; eliminate misleading random data; date/time consistent |
| /dashboard/overview | unified /api/analytics/total-visitors, total-checkins, avg-duration, repeat-visitors, top3-buildings, visitors-per-building | daily_visitor_counts, entry_exit_log, buildings; use seed and one simulated update |
| /dashboard/heatmaps | unified /api/heatmap/{activity-level,peak-occupancy,avg-dwell-time} | entry_exit_log; optional after overview |
| /dashboard/buildings | unified /api/buildings | buildings/exhibits; read & available edits only |
| /dashboard/events | events /api/events and categories | avoid duplicate event ownership |
| /dashboard/export | unified /api/export/* | fix 5005→configured host, freeze event range, verify one export |
| /dashboard/organizers | unified /api/organizers, /api/auth | demo organizer; no live mail |
| /auth/profile | direct Supabase users/interests/user_interests | local safe demo or authorized replacement; avoid live auth/public bypass |
| /notifications, /memories | events routes; SQL tables, images | optional; no uploads to old infrastructure |
| /kiosk | existing UI | low priority/excluded from primary demonstration |

## 7. Database recovery strategy

Archive `backend/events/sql/Thisen_script.sql` defines Events, Categories, interested_category, ratings, interested_events, buildings, current_status, Organizer, exhibits, entry_exit_log, visitors, daily_visitor_counts; `data_thisen.sql` includes seeds, building_visit_stats and triggers. Older `script.sql` defines integer ID, zones, tags and separate entities. Other SQL scripts include notifications, filter_catagories, memories/votes and Supabase building mirror. Do not apply every script sequentially; conflicting table names and shapes can fail. Inspect seed data for PII; replace with synthetic fixtures.

Recommendation: one new local PostgreSQL instance if available; preserve logical DB/service config, start with later schema matching actual queries. Determine whether one shared demo DB is valid or separate schemas/databases are necessary based on startup and tests, not convenience. Keep events/organizer contracts and original SQL logic. For simulation use canonical IDs from original campus SVG/maps, with a repeatable seed and explicit synthetic source. Prefer writing safe synthetic entry/exit/occupancy records and letting original queries calculate metrics.

For QR API use a configurable local compatible adapter or fixture endpoint that reproduces BUILDING shape; normalize the cache and upstream payload to consistent building_id/building_name/current_crowd/capacity/time. The simulator is new 2026 restoration work, not historical feature. Only one primary input simulator needed. No need to recreate MongoDB mobile, physical RFID, YOLO or cloud n8n.

## 8. Decision gate and remaining unknowns

**Recommendation for Gate A:** use pinned archive, not historical September mesh; keep separate reference architecture, maintain existing two backend processes, prioritize authentic web demonstration. It preserves actual late-2025 evolution and reduces runtime scope while still documenting original distributed architecture.

- Cloud provider and deployed domain unknown; user recalls cloud, possibly Vercel/AWS.
- Exact personal commits and production deployment topology not confirmed; user directly confirms frontend/backend integration and nature of final challenges.
- No endpoint live tests, database validation, source execution, frontend build, original screenshots or actual runtime behavior verified. Known defects are source findings, not all proven event-day incidents.
- Repo rights/publication permission and owner/name need confirmation. Do not push old history or credentials.
- Next: Codex Phase B isolated startup, using AGENTS.md and backlog. Proceed only after user agrees with Gate A and repository strategy.
