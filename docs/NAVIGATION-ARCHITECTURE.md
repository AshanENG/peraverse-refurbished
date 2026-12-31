# Navigation in the private rehearsal
Phase R source design. See the [event flow](EVENT-TO-MAP-INTEGRATION.md) and [editor](NODE-VISUALIZER.md). No deployment inference.

```mermaid
flowchart LR
  E[Event building_id] --> B[pv_synthetic.buildings]
  H[Heatmap and analytics] --> B
  B -->|stable ID| V[pv_navigation.venues]
  A[Normalized legacy name or alias] -->|unique match only| V
  V --> S[SVG outline]
  V -->|optional unique node| N[nodes]
  N --- X[edges with geometry]
  X --> T[Turf snap]
  T --> D[Dijkstra]
  D --> L[Leaflet route]
```

## Evidence and reconciliation
The J file backend/events/maps/path.json has 94 nodes and 100 edges. The October fee9ce9 JSON and reviewed SQL import each have 98 and 105. The later fork JSON is empty. R uses backend/navigation/seed.json for initialization only. Its 98 nodes and 105 edges come from reviewing navigation_schema.sql and import_navigation_data.sql, excluding executable historical setup. The SQL preserves the expansion and fixes the misleading 81_80 link whose earlier endpoint read 82. Node 81 uses longitude 80.592200 instead of 80.592220. R changes SQL 37→43 to 36→43 because the geometry begins at 36 and 37 already connects to 36. Keep geometry. Compared with J the expansion adds nodes 94–97, moves 81, removes 59→81 and adds 11→94, 94→95, 9→94, 81→96, 96→97 and 97→54. These source corrections require on-map and field review.

95 nodes connect to 0. Keep unassigned isolated 89, 90 and 91 for historical reference. Engineering Library B10 moves from 29 to 95, Workshop B2 from 44 to 38, EOE B16 stays on corrected 81. B20 → b20 → 92, B13 → b13 → 20, B6 → b6 → 15. Materials B28 uses 27, B21 retains 56, B23 owns 50 instead of sharing with B4. B12 has incompatible location descriptions. Duplicate b31 names are aliases, and no separate B18A exists in the synthetic catalog. Unassigned keys are B3, B4, B5, B8, B9, B12, B17, B19, B25, B26 and B27. They remain legitimate records.

## Ownership and service contracts
J's 34 canonical building IDs and names remain in pv_synthetic. Event writes on 5000 store the building key and display location. Navigation owns SVG, immutable aliases, optional label, map zone and optional unique node. Legacy mappings.json, buildingApi.js and buildingData.js are compatibility and search resources, never authoritative route endpoints. Historical shared/buildings.json and buildingMappings.js were reviewed for aliases and conflicts. Search metadata can still differ from map labels. The existing routing algorithm stays in the events service. No separate 3001 process.

```mermaid
sequenceDiagram
 participant UI as Admin panel
 participant API as Organizer 5000
 participant DB as Local PostgreSQL
 participant Maps as Events 3036
 UI->>API: GET /api/navigation with bearer
 API->>DB: Check current session and administrator
 DB-->>UI: Via API, version and graph
 UI->>API: PUT /api/navigation with version and one edit
 API->>DB: Check session, begin, lock and validate version
 API->>DB: Save nodes, edges, venues and revision together
 DB-->>UI: Via API, committed graph
 Maps->>DB: Read latest graph per route
 DB-->>Maps: Consistent snapshot
```

GET and PUT require approved admin, with expected 401 for absent, wrong-kind or revoked sessions, 403 for a reader, 409 for stale edits and 422 for invalid operations. Body includes integer version and type. add takes from, lat, lng. move takes id, lat, lng. remove takes id. link and unlink take from and to. bend adds via as up to 30 intermediate latitude/longitude pairs. venue takes id, node, label and zone. Validation checks references, bounds, duplicate positions, endpoint geometry, assignment exclusivity and connectivity. Only CLI supports full restores. Each save rewrites small tables in one transaction. Snapshots grow with saves. Use exclusively on a disposable loopback database. Review access, retention, rate limits and concurrency before any broader use.

## Lifecycle
Use [deployment prerequisites](DEPLOYMENT-GUIDE.md). The pv_demo owner needs schema creation rights on peraverse_demo. The idempotent graph-init creates pv_navigation and its tables on first run. It does not upgrade an incompatible existing schema. PostgreSQL reads are required. Database errors have no static fallback. Reload other open panels or reopen visitor destinations after editing. An already drawn route is a snapshot.

```sh
node demo/run.cjs graph-init
node demo/run.cjs graph-check
node demo/run.cjs graph-backup
```

Record revision N. Backup writes an exclusive navigation-N.local file in the working directory. Keep it private. To roll back with the same database use `node demo/run.cjs graph-restore N` with that integer. This appends a new revision from the database snapshot. There is no file import command. Back up the database separately before destroying it. Only use `node demo/run.cjs graph-reset` to deliberately reseed the graph. Normal, peak and synthetic account reset are separate. See [handoff](history/PHASE-R-HANDOFF.md).
