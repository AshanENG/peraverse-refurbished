# Phase B–F prioritized backlog

Status: Phase A static audit completed; execution not started. Total original budget 8h; aim to use remaining time efficiently. Use MASTER_PLAN.md for timings, gates, fallbacks. All tests pending.

| ID | Priority | Task | Acceptance | Time box |
|---|---|---|---|---|
| B01 | P0 | Obtain authorized pinned archive locally; record provenance; inspect/sanitize secrets and PII | No original credentials used, original untouched, safe local snapshot | 15m |
| B02 | P0 | Check Codex Node/npm and PG/Docker availability, install via lockfiles, run frontend independently | Reproducible commands + actual logs; original UI captured where possible | 25m |
| B03 | P0 | Start original Express services with demo environment config, record failures | Health/route results and exact error list | 20m |
| C01 | P0 | Restore minimal later PostgreSQL schema and fictional seeds, map canonical campus IDs | Fresh reset, query results for events/buildings/counts; no old visitor records | 30m |
| C02 | P0 | Standardize API base config; fix I01–I02, I07–I08 as relevant | Intended URLs reachable; original route shapes preserved | 20m |
| C03 | P0 | Fix HTTP/Socket.IO wiring (I03) | Map search works, routing if available; record route test | 15m |
| C04 | P0 | Compatible QR/occupancy adapter, deterministic synthetic data and normalize I04/I05 | Same consistent IDs/counts on heatmap and overview; clearly labeled synthetic | 35m |
| C05 | P0 | Safe local dashboard access, avoid emails/external Supabase; read-only priority pages | Demo-only identity, no public bypass; homepage/map/events/overview available | 20m |
| D01 | P1 | Repair accessibility, layout and responsive issues, preserve branding | User-approved representative screens; original UI preserved where usable | 60m |
| E01 | P0 | Smoke-test prioritized real workflows and demo reset | PASS/PARTIAL/FAIL/NOT TESTED, exact substitutions and logs | 45m |
| E02 | P0 | Capture real demo screenshots, optional interaction recording | 4+ authentic images if available with demo labels | 15m |
| F01 | P0 | Write provenance, original vs restored diagrams, README, engineering case study | Sources and dates, team attribution, exact limits | 60m |
| F02 | P1 | Create short video or screenshot carousel; portfolio/LinkedIn drafts | Authentic UI captures; separate historical vs demo; user review | 60m |

P2 optional: report export, building/event administration, analytics drilldown, notification/memories, visitor auth, UI polish and public deployment only if approved. Standalone mobile/kiosk, video inference and actual RFID out-of-scope.

Priority fallback: if DB unavailable in Codex, evaluate local permitted runtime or compatible API fixture adapter, not a rewrite. If core services cannot boot, original UI plus documented compatible mocks. If frontend cannot run, historical case study with accurately labeled visual material. Stop spending time on noncritical defects when minimum showcase works.

Verification outcomes must distinguish historical source evidence, user recollection, and new implementation results. In particular the source already has random crowd generation; never claim all new mock behavior was present or production-capable in 2025.

Gate A pending explicit confirmation of baseline and private repository owner/name + permission to reproduce team code. Gate B after isolated startup. Gate C after minimum end-to-end path. Gate D before screenshot capture. Final gate before any publication.

## Active extension · supersedes the pre-execution status above

- G1 filtered CSV/PDF and empty responses. G2 authenticated organizer approval, roles and drilldowns.
- G3 single event writer and visitor reads. G4 fixed building keys and capacity editing.
- G5 local visitors, interests, feedback and communications. G6 inspect available prediction logic.
- G7 replay attendance scenarios through shared storage.
- H verify permissions, contracts, exports and browser flows. I review layout, safety and reproducibility.
- J record separate, indexed media, document actual outcomes and package privately.

## Disposition

| Work | Outcome |
|---|---|
| G1 | Complete for attendance. Other placeholder report types excluded. |
| G2 | Approval, revocation, protected reader access and building drilldown verified. |
| G3 | Schedule CRUD, visitor reads, search and participation verified. |
| G4 | Fixed identities and editable capacity. Original creation and deletion disabled. |
| G5 | Local account, recommendations, feedback, text sharing, moderation, votes and notice filters. External and image workflows excluded. |
| G6 | Component EMA calculation recovered and tested with synthetic samples. Field accuracy unknown. |
| G7 | Six deterministic scenarios and reset verified. |
| H and I | [Test groups and remaining qualifications](docs/TEST-REPORT.md). |
| J | [Private asset inventory](docs/SHOWCASE-ASSET-INDEX.md) and [handoff](FINAL_HANDOFF.md). |

No new work queued. Revisit only with explicit scope approval.

## Phase R verification status

[Phase R handoff](PHASE-R-HANDOFF.md) · **Partial**. Event links, persisted navigation and admin tools are implemented on the private branch. Only isolated graph and resolver checks ran. Use Phase J for validated footage. Live regression, restart and capture remain open.
