# PeraVerse — Refurbishment & Portfolio Master Plan

**Version:** 1.0  
**Prepared:** 25 December 2026  
**Project:** CO227 / E21 — PeraVerse, University of Peradeniya  
**Target:** One focused working day (approximately 8 hours); 4-hour minimum viable showcase if necessary  
**Status:** Planning approved in principle; implementation not started.

---

## 1. Objective and success criteria

Restore the original integrated PeraVerse web application sufficiently to demonstrate the integration, testing and deployment work performed by the team for EngEx 2025. The portfolio must illustrate the engineering history, collaboration challenges and original architectural choices, not present a newly built platform as historical work.

The exhibition took place on 23–27 September 2025. The project belongs to the wider PeraVerse multi-team ecosystem. The integration team consisted of Ravindu Ashan, Chamika Uduwaka, Thisen Lakdinu and Fikry Nuhuman, supervised by Ms. Yasodha Vimukthi.

### Scope decisions

| Decision | Agreed approach |
|---|---|
| Product | Integrated visitor and organizer web UI |
| Primary demonstration | Homepage, interactive map, events, crowd heatmap, organizer dashboard and reports |
| Secondary functionality | Authentication, notifications, feedback and memories, where needed and achievable |
| Excluded from the first sprint | Standalone mobile application, physical RFID/CCTV hardware, independent kiosk restoration, new product features |
| Architecture | Preserve the original architecture and explain historical evolution; no wholesale rewrite or arbitrary consolidation |
| Data | Recover existing schemas and public exhibition information; use synthetic, clearly marked visitor and crowd data |
| Expired services | Replace with compatible local adapters or mock services at original integration boundaries |
| Visual design | Keep recognizable original identity; fix substantial usability, responsiveness or visual issues only |
| Publication | Accurate engineering case study, GitHub documentation, screenshots, optional short original trailer, portfolio and LinkedIn material |
| Original repositories | Read-only; do not modify, delete, rewrite or publish changes to them |

### Minimum viable showcase (MVS)

- [ ] Application opens successfully in a reproducible demo environment.
- [ ] At least the original visitor homepage/map and organizer dashboard or heatmap render with coherent demo data.
- [ ] At least one genuine end-to-end interaction works through an existing backend or clearly documented compatible adapter.
- [ ] A repeatable scenario and reset method exist.
- [ ] Original architecture, contribution boundaries and restoration adaptations are documented.
- [ ] Four or more authentic screenshots are captured (or fewer, if transparently reported).
- [ ] All public material distinguishes original functionality, restored functionality and simulation.
- [ ] No exposed credential, private visitor information or unapproved third-party code is published.

A full production recovery is **not** required for this sprint. Public hosting is optional; a local functioning demo and video are sufficient.

## 2. Evidence register and source of truth

### Key repositories and project pages

| Source | Purpose |
|---|---|
| [University integration repository](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration) | Preferred modern restoration baseline; latest inspected main commit a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e, 18 Nov 2025 |
| [Historical final_code](https://github.com/Thisen2002/final_code) | Exhibition-era candidate; deployment instructions, separated services, gateway and DB scripts; exact production snapshot not yet confirmed |
| [2yp_experiment](https://github.com/Thisen2002/2yp_experiment) | Refactoring history including heatmap, feedback, UI, signup and finalization changes |
| [Chamika's fork](https://github.com/Chamika-Uduwaka/e21-CO227-Peraverse-integration) | Additional archive / recovery source |
| [University integration project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/) | Official description of integration, testing and deployment |
| [Separate PeraVerse documentation](https://github.com/cepdnaclk/e21-co227-Peraverse) | Incomplete historical documentation, not primary executable code |
| [E21 project directory](https://projects.ce.pdn.ac.lk/co227/e21/) | Component-team references |
| [EngEx 2025 official site](https://engex2025.pdn.ac.lk/) | Exhibition context |
| [University EngEx report](https://www.pdn.ac.lk/news/42/engex-2025-nurturing-engineering-for-the-future) | Event dates and public background |
| [Chamika's public project account](https://lk.linkedin.com/in/chamika-uduwaka-b62324331) | Corroborating team and collaboration context |

### Component repositories to inspect only as needed

All are in the [cepdnaclk organization](https://github.com/cepdnaclk).

- [Interactive map](https://github.com/cepdnaclk/e21-co227-Interactive-Exhibition-Map-Peraverse)
- [Event list](https://github.com/cepdnaclk/e21-co227-PeraVerse-Event-List-Page) and [event details](https://github.com/cepdnaclk/e21-co227-PeraVerse-Event-Details-Page)
- [Predictive heatmap](https://github.com/cepdnaclk/e21-co227-PeraVerse-Heatmap-Predictive-Analysis) and [real-time heatmap](https://github.com/cepdnaclk/e21-co227-Heat_map)
- [Organizer frontend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Core-Frontend), [core backend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Core-Backend) and [analytics backend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Analytics-Backend)
- [Bookmark and notification system](https://github.com/cepdnaclk/e21-co227-ExpoEvent-Task1-C-Bookmark-and-Notification-System)
- [RFID lifecycle](https://github.com/cepdnaclk/e21-co227-RFID-Hardware-and-Tag-Lifecycle), [registration](https://github.com/cepdnaclk/e21-co227-Registration-Portal), [CCTV counting](https://github.com/cepdnaclk/e21-co227-Smart-Crowd-Monitoring-System-Using-Yolo-And-Deepsort) and [QR tracking](https://github.com/cepdnaclk/e21-co227-QR-AI-Entry-Exit-Tracking-System)
- [Mobile app](https://github.com/cepdnaclk/e21-co227-Crowd-Balance-Mobile-App) and [kiosk](https://github.com/cepdnaclk/e21-co227-PeraVerse-Kiosk-System) — references only unless the integrated web UI directly depends on them.

### Known facts vs assumptions

- Historical documentation describes an Express gateway on port 8080, separate events, maps, heatmap and organizer services. The exact configuration actually deployed during EngEx has not been confirmed.
- The later integration repository has a React/Vite/TypeScript frontend and two main Express backends: events/maps/heatmap and a consolidated organizer backend. The organizer backend README describes merging seven original services.
- PostgreSQL and Supabase are used in the integrated source; the separate mobile application uses MongoDB Atlas. Do not assume every ecosystem database is required to run the integrated web application.
- Hardcoded localhost addresses, multiple SQL schemas, credential-like values in source, committed environment files and incomplete documentation have been observed. Expired services and specific miscommunication incidents still require verification.
- The archive's project metadata incorrectly refers to PeraMorphiq, while the official university page correctly describes PeraVerse.
- Original hardware and deployment data are unavailable according to the user. No historical visitor statistics will be inferred from synthetic data.
- Portfolio statements about exact personnel responsibilities, conflicts, deployed topology or metrics must be corroborated by evidence or the team's recollection.

Maintain an evidence log with: claim, source URL/commit/path, what the source actually shows, confidence, and whether user confirmation is pending.

## 3. Repository strategy — separate restoration repository

**Recommendation:** create a new private personal repository, tentatively named `peraverse-refurbished`. Do not create or alter it until the user confirms the owner/name and agrees to the approach.

Why not simply work on the original repository?

- The original is a departmental historical artifact with multiple contributors.
- Restoration changes should be visibly separate from the 2025 project.
- The original source contains committed environment files and credential-like values, so blindly forking or pushing the complete Git history would propagate potential secrets.
- Ownership and license/redistribution rights must be checked. A public GitHub repository is not automatically licensed for republication.

### Setup workflow

1. Confirm the GitHub account and repository name with the user.
2. Keep original repositories as read-only sources; clone or retrieve approved snapshots into isolated local scratch.
3. Record exact upstream repository URLs, branch names, commit SHAs and original team credits.
4. Inspect source, dependencies, assets, database seeds and Git history for secret-like or private material without using old credentials.
5. Confirm authorization to copy team-owned code/assets to a new private workspace. If uncertain, work locally until clarified; do not publish copied material without approval.
6. Build a sanitized baseline snapshot: remove tracked environment files, replace embedded credentials with safe placeholders, remove private datasets, provide `.env.example`, ensure `.gitignore` protects secrets.
7. Initialize a new repository with a clearly labeled baseline commit only after checks. Do not import contaminated history. Use a provenance document to preserve historical links.
8. Tag the baseline after validation (e.g., `restoration-baseline`). Use a `restore/demo` branch for changes and small descriptive commits.
9. Keep new repository private throughout restoration. Obtain team/department permission where required before making it public, and verify security, attribution and asset rights.
10. If permission to republish is unavailable, keep the original repo as the public source link; publish only an authorized case study, screenshots and/or independently authored simulator/documentation.

Suggested structure:
```text
peraverse-refurbished/
  README.md
  .gitignore
  .env.example
  src/                         # original integrated web UI, where authorized
  backend/                     # original service boundaries
  demo/                        # new simulator, fixtures, reset scripts
  docs/
    PROVENANCE.md              # originals, sources, commits, credits
    ARCHITECTURE-2025.md        # original and later architecture with evidence
    RESTORATION-2026.md         # exact changes and known limitations
    INTEGRATION-CASE-STUDY.md   # problems, approaches and lessons
    TEST-REPORT.md
    PROJECT-PLAN.md
  scripts/                     # local setup and launch helpers
  showcase/                    # approved screenshots and assets
```
Use existing paths rather than rearranging the code unnecessarily; this layout is an intended documentation convention, not a required refactor.

## 4. Execution schedule (8-hour target)

Track actual elapsed time. Ask for user approval at each major decision gate; never wait unnecessarily for minor implementation details already decided.

| Time | Phase | Output / gate |
|---|---|---|
| 0:00–1:00 | A. Evidence and dependency audit | Architecture, dependency inventory, baseline selection |
| 1:00–2:00 | B. Isolated startup | Build/boot results and original UI screenshots |
| 2:00–4:00 | C. Essential restoration | Working local data/services and mock inputs |
| 4:00–5:00 | D. Targeted UI fixes | Visually coherent priority screens |
| 5:00–6:00 | E. Test and capture | Reproducible scenario, test report, screenshots |
| 6:00–8:00 | F. Portfolio and publication | README, case study, assets, optional video |

Treat these as time boxes rather than promises. If time is lost, prioritize the MVS and use the fallback ladder in section 10. Secure, accurate reporting outranks the deadline.

## 5. Phase A — Audit and historical reconstruction (60 min)

### A1. Identify and pin baseline
- [ ] Retrieve the university integration snapshot and historical `final_code` reference.
- [ ] Compare package manifests, directory trees, scripts, routing structure, SQL files and relevant changes across versions.
- [ ] Record source commits and distinguish archive date from actual development/deployment date.
- [ ] Choose later consolidated snapshot by default for ease of recovery, retaining earlier architecture as historical evidence. If the older version is materially more complete or easier to run, switch only after documented comparison and user approval.

### A2. Trace original architecture
- [ ] Inspect `final_code/UNIFIED_SERVER_README.md`, `PRODUCTION_DEPLOYMENT.md`, `ecosystem.config.cjs`, `init-databases.bat` and startup scripts.
- [ ] Inspect university `backend/unified-backend/README.md`, events backend docs, frontend routing and data-access modules.
- [ ] Draw two architecture views: earlier distributed services and later consolidated implementation. Mark uncertain production details explicitly. Do not imply the 2026 simulator existed in 2025.

### A3. Create dependency matrix
For each priority page record:

| Page | UI route | API/service | DB/table or upstream | Status | Restoration action | Test |
|---|---|---|---|---|---|---|
| Homepage | / | Inspect | Inspect | TBD | Preserve | Render |
| Map | /map | Events/maps service | Map assets/buildings | TBD | Repair | Search and route |
| Events | /events/* | Events backend | Events/categories | TBD | Seed and verify | List/details |
| Crowd monitoring | /crowd-management | Heatmap endpoint | Buildings/status/crowd source | TBD | Simulator | Update |
| Organizer | /dashboard/* | Unified backend | Organizer/analytics tables | TBD | Seed and verify | Dashboard and export |

- [ ] Find every actual endpoint needed for these screens; do not rebuild entire unrelated team services.
- [ ] Separate local database, direct Supabase client, email, chatbot, CCTV/RFID and WebSocket dependencies.
- [ ] Mark missing, unavailable, unknown and working dependencies distinctly.

### A4. Capture integration challenges
- [ ] Search relevant commits and available original pull requests, not just the archive. Look for API mismatches, schema differences, port and CORS issues, auth failures, startup/deployment problems, and UI merge fixes.
- [ ] Cross-reference component repositories only when necessary to establish a specific discrepancy.
- [ ] Record 3–5 evidence-backed examples with original symptoms, constraints, actual changes and tradeoffs.
- [ ] Ask the user to confirm personal role, actual deployment environment and remembered challenges; do not label every mismatch as miscommunication or attribute blame without evidence.

**Gate A:** Show the user the baseline choice, original architecture sketch, priority screens and main risks. Agree before substantial code changes.

## 6. Phase B — Isolated execution (60 min)

- [ ] Verify available Node.js/npm, PostgreSQL, Docker or equivalent runtime and Git access. Use lockfiles and compatible Node version; do not indiscriminately upgrade dependencies.
- [ ] Inspect scripts before running. Never run old startup scripts with live credentials or against production databases.
- [ ] Create fresh demo-only config and local DB(s). Keep services bound to local interfaces where practical.
- [ ] Install and start frontend and required backends independently; collect logs.
- [ ] Record a precise command, environment, actual result and error for each failed build/start.
- [ ] Capture original UI screenshots wherever screens can render, before visual edits.
- [ ] Identify the smallest set of blockers for priority pages.

**Gate B:** Review working vs broken pages and decide which modules are worth restoring within the remaining time.

Fallbacks: package incompatibility → use appropriate historical runtime and pinned dependencies; inaccessible repository → alternate authorized snapshot or component source; unable to install dependencies → use existing build if available, otherwise move to documented prototype/visual fallback without claiming real execution.

## 7. Phase C — Restore essential integrations (120 min)

### C1. Databases and dependencies
- [ ] Inspect SQL migrations and existing seed scripts. Reconcile conflicting schemas by checking actual queries, expected columns and identifier relationships.
- [ ] Use fresh local PostgreSQL database(s) or separate schemas as compatible with the original. Multiple databases can share one local instance without merging their logical service ownership.
- [ ] Recreate the minimum tables needed for priority workflows, seed with fabricated names/IDs and public exhibition names where appropriate, and document omitted tables.
- [ ] Replace expired cloud credentials with new isolated demo settings. For direct Supabase calls, use an authorized new project, local Supabase or a compatible adapter as feasible; do not contact former databases using found secrets.
- [ ] Make database setup/reset repeatable. Keep real visitor and event-participant personal data out.

### C2. Restore interfaces
- [ ] Replace hardcoded development hosts with environment-configured endpoints without changing response contracts.
- [ ] Restore original routing/service boundaries. If the later source already consolidates services, preserve that implementation rather than inventing microservices.
- [ ] Normalize only necessary data fields in adapters (building IDs, event IDs, timestamps, occupancy, counts); document mapping and response format.
- [ ] Preserve original authentication where safe to demonstrate; do not expose weak historical authentication publicly. For local demo, use explicitly labeled demo identities or a restricted demo mode; never present a bypass as secure production login.
- [ ] Disable external email or notification sending; simulate or capture locally only.
- [ ] Use read-only test requests or isolated local service tests; do not probe old live infrastructure with stale credentials.

### C3. Virtual exhibition inputs
- [ ] Identify the hardware-facing contract that feeds crowd/occupancy or attendance metrics.
- [ ] Implement one small deterministic simulator or fixture adapter under `demo/`; match only the endpoints needed by the existing frontend/backend.
- [ ] Support static baseline and two repeatable scenarios: normal traffic and peak traffic. Optional crowded-zone scenario if time permits.
- [ ] Maintain coherent relationships: nonnegative occupancy, arrivals/departures consistency, stable building IDs and capacities, timestamp ordering.
- [ ] Prefer event inputs flowing through existing backend and analytics; if an endpoint must return fixture aggregates, label it as mocked in the technical report.
- [ ] Provide seed/reset commands and a documented simulated-data indicator.
- [ ] No live camera images, RFID tags, external notifications or actual visitor identities.

**Gate C:** Demonstrate the priority end-to-end flow; if blocked, freeze scope and choose the appropriate fallback. Do not expand features.

## 8. Phase D — UI refinement (60 min)

- [ ] Compare running screens with the archived UI; preserve PeraVerse branding, EngEx context, visual hierarchy, map assets and recognizable navigation.
- [ ] Fix broken layout, clipping, unreadable text, inaccessible controls, obvious responsiveness issues and broken loading/empty/error states.
- [ ] Apply modest consistency improvements across independently developed modules only where useful.
- [ ] Avoid wholesale visual redesign unless an original page is unusable. Get approval for major identity changes.
- [ ] Add a discreet demo-data disclosure where applicable. Remove misleading live status if data is simulated.
- [ ] Check desktop and mobile browser widths for the integrated web UI; do not build a standalone mobile application.

**Gate D:** User reviews representative screens and approves the visual direction before capture.

## 9. Phases E & F — Verification, evidence and publication (3 hours)

### E1. Test matrix (45 min)

| Workflow | Expected behavior | Evidence to capture |
|---|---|---|
| Launch/reset | Starts from documented command, deterministic seed | Terminal log |
| Homepage | Primary navigation works | Screenshot |
| Interactive map | Search/select a building, display route if implemented | Screenshot/video |
| Events | List and detail display coherent events | Screenshot |
| Heatmap | Simulated occupancy changes propagate | Before/after screenshots |
| Dashboard | Metrics reflect seed/simulator inputs | Screenshot |
| Reporting | Download valid PDF/CSV if practical | Test output |
| Auth | Demo-only account access or safe restricted demo mode | Test result |
| Responsive layout | No major clipping on representative sizes | Screenshots |

Mark each PASS, PARTIAL, FAIL or NOT TESTED. Give exact limitations; do not infer testing success. Capture an error log for failures and keep the simulator clearly identifiable. Run any available original tests where time allows; new smoke tests cover key contracts.

### E2. Capture authentic evidence (15 min)
- [ ] Fix browser zoom, resolution, demo scenario and data timestamp.
- [ ] Capture at least four screens, ideally homepage, map, heatmap, organizer dashboard and event details; only capture real running UI.
- [ ] Save original captures before making staged device mockups.
- [ ] Capture a short screen recording of map interaction and simulated crowd update if possible.
- [ ] Never create AI-generated UI images and present them as original screenshots.

### F1. Engineering case study and README (60 min)
- [ ] Title: PeraVerse — Smart Exhibition Management & Crowd Balancing System.
- [ ] Context and intended use during EngEx 2025; link the university project page.
- [ ] Original architecture diagrams (dated) and actual integration approach.
- [ ] Highlight integration, testing and deployment rather than taking credit for all modules.
- [ ] Explain 3–5 verified challenges using problem → evidence → actual response → lesson; explicitly label recollection and inference.
- [ ] Discuss improvements that could have helped (contract-first design, shared IDs/configs, early integration, CI, communication) as lessons rather than implying those practices were all used.
- [ ] Separate historical contribution from 2026 restoration and simulation.
- [ ] Include linked original repos, full team and component credits, setup commands, demo credentials only if safe, test status, limitations, license/permission status and screenshot captions.
- [ ] Correct PeraMorphiq metadata only in authorized new documentation; do not edit the original archive.
- [ ] Draft LinkedIn article, short project description, CV bullets and portfolio card. No claim that all EngEx attendees were tracked without verified records.

### F2. Media and delivery (60 min)
- [ ] Optional 60–90 second product demo trailer: real event context → map/events → crowd updates → organizer dashboard → original architecture and team contribution → credits and links.
- [ ] Use screen recordings and authorized original assets; any added music must be original or otherwise authorized. Do not label scenes with synthetic data as actual EngEx footage.
- [ ] If video editing is too time-consuming, deliver a short unedited demo recording or screenshot carousel, not a rushed misleading trailer.
- [ ] Present the final portfolio links and note what is local-only versus hosted.
- [ ] Optional public demo deployment only after permissions, secret handling, privacy and basic security checks pass. Otherwise provide local demo instructions and recording.

**Final gate:** User approves accuracy, attribution, UI screenshots and media. Do not publish to GitHub, LinkedIn or a public website unless specifically requested and authorized.

## 10. Backup plans and triage

Use the highest feasible level, stepping down only when time or technical blockers require it.

| Level | Restoration outcome | Trigger / backup |
|---|---|---|
| A — Preferred | Original integrated UI + original core backends + replacement databases + simulator | Proceed if startup and core contracts succeed |
| B — Compatible service demo | Original UI + working original services where feasible + small replacement API adapters | Database recovery impossible or backend blocked; document every substituted endpoint |
| C — Frontend demonstration | Original UI + fixture-driven data at the API boundary | Multiple services cannot start; no claims of full backend restoration |
| D — Historical case study | Original public documentation, diagrams, authorized authentic images and clearly labeled reconstructed mockups if necessary | Original UI cannot run; no claim that screenshots are functioning application |
| E — Pause | Preserve findings and a repair backlog | Rights, secrets, missing access or safety blocker; do not force publication |

**4-hour emergency target:** 45 min audit; 45 min startup; 90 min priority demo; 30 min captures; 30 min short README/case study. Skip reports, optional workflows, custom trailer and hosting. If time remains, resume the full plan.

### Specific failure handling
- Old Supabase/DB unavailable: local schema and synthetic fixtures; do not try old credentials.
- Duplicate or inconsistent IDs: explicit mapping in adapter; report assumptions.
- Historical screenshot missing: capture running restored UI; if impossible label an illustrative mockup separately.
- Missing original source: alternative authorized archive; otherwise replace narrow contract, not claim original implementation.
- Hardware absent: emit deterministic synthetic events; never fabricate historical data.
- Login broken: local demo-only mode, restrict external access; mark auth test partial.
- React build blocked: pin runtime/dependencies or use previously provided original build; avoid broad upgrades.
- PDF export broken: preserve code and mark report feature incomplete; show optional analytics screenshot instead.
- No deployment permissions or network: local or recorded demo, publish only approved materials.
- Repository contains possible secrets: stop push, redact/rotate with owner, review history; keep original untouched.
- User corrects architecture or remembers a different workflow: update evidence status and plan before public wording.

## 11. Definition of done and progress tracker

| Phase | State | Acceptance |
|---|---|---|
| A | Not started | Verified baseline and dependency map |
| B | Not started | Execution and baseline evidence |
| C | Not started | Priority workflow demo or documented fallback |
| D | Not started | Approved selective UI refinement |
| E | Not started | Smoke test report and authentic screenshots |
| F | Not started | Accurate case study and media package |

At each step record time used, commands/actions, observations, decisions, commit or source reference, blockers, and next step. Maintain a short restoration changelog. Ask before advancing past major gates.

**Stop rule:** Once the MVS works and the case study can be supported by evidence, stop unnecessary redevelopment. The objective is to showcase the team's historic integration experience, not produce a falsely attributed new application.

## 12. Next action

Confirm the separate private repository strategy and a repository owner/name. Then start Phase A, first comparing historical `final_code` with the later university integration archive and identifying the real service/API dependencies of the integrated website.

No repository has been created or modified by this plan. No original environment has been run, and the original production deployment has not yet been recovered. The estimated schedule and prioritized screen list are planning decisions subject to the results of Phase A.

**Guiding principle:** Restore what we built. Demonstrate what we achieved. Explain what we learned.

## Approved extension · 28 December 2026

The owner expanded the private scope after A–F. Preserve 99ac1d2 and prior media.
G repairs original web contracts, starting with attendance exports and access control.
Use the November hosts and one isolated schema. Check prediction provenance before
showing any forecast. H verifies API, browser, scenarios and regressions. I fixes
observed defects, reviews safety and rehearses startup. J records final screens and
workflows, inventories evidence and freezes a private handoff. Stop before publication.

## Closeout · 28 December 2026

The approved extension has reached the private handoff. The A–F tracker above is historical. The local application follows the preferred two-host restoration path. [Final results](FINAL_TECHNICAL_REPORT.md), [verification](docs/TEST-REPORT.md) and [assets](docs/SHOWCASE-ASSET-INDEX.md) supersede the pre-execution checklist. Freeze development after the handoff. External use requires separate permission.

## Phase R · personal contribution recovery

Preserve c9968e5 and its media. Audit the September prototype, October fork and later branch separately. Restore event selection before routing, reconcile graph integrity, adapt the editor to authenticated organizer access, then verify persistence and capture new evidence separately. No historical deployment or public release is assumed.

## Phase R verification status

[Phase R handoff](PHASE-R-HANDOFF.md) · **Partial**. Event links, persisted navigation and admin tools are implemented on the private branch. Only isolated graph and resolver checks ran. Use Phase J for validated footage. Live regression, restart and capture remain open.
