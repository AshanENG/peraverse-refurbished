# Restoration log

25 December 2026 UTC. Gate A approved for private work only. Phase A evidence is recorded in TECHNICAL_AUDIT.md. No upstream writes, historical database import, deployment or publication.

* 06:08–06:09 — preflight. Fetched the empty workspace's configured main (295f1b5) and reviewed all five handoff documents. Git access recovered after sandbox proxy denial. Docker socket inaccessible and psql absent.
* 06:10–06:13 — B01. Created restore/demo. Fetched university SHA in isolated scratch with git fetch --depth=1. Checked manifests, SQL seed locations, credential patterns, external domains, contacts, ignore rules and staged files against original sensitive settings without printing secret values. See PROVENANCE.md. Local tag restoration-baseline at e163c0d. Snapshot only, no import of upstream history. No full historical security or media rights clearance.
* 06:11–06:14 — B02/B03 overlapped. Installed pinned packages and prepared disposable password-protected PostgreSQL outside the repository. Bound the three listeners to loopback (e950795). No route, schema, business logic or visual repairs attempted.
* 06:14 onward — recorded build, startup, HTTP and Chromium evidence in TEST-REPORT.md. Repeat probes in independent scratch. Remaining work begins at Gate B. Recommend original React and both Express processes with local PostgreSQL, synthetic occupancy and demo login. Defer export and secondary flows.

Phase B elapsed about 8 minutes (06:10–06:18 UTC), excluding preflight and approval wait. Removed temporary unsanitized checkout after checks. Gate B pending.

## Phase C — Gate B approved, December 25

Work began at 06:21 UTC. Source reference remains restoration-baseline. See [demo instructions](../demo/README.md) and [test evidence](TEST-REPORT.md).

* C01 (0a67e21) — created a separate PostgreSQL schema derived from the later university definitions, with canonical B1–B34 IDs and four fictional exhibits and events. Rebuilt the two required attendance aggregates from synthetic visits. No archive seed records, hardware or historical credentials. Events and organizer processes share one logical campus dataset.
* C02 and C05 (914c819) — centralized service origins, corrected organizer and export URL drift, fixed JWT ID casing and login navigation, and ensured the overview fetches at startup. Removed unused imports and flattened the nested visitor interests response. Visitor authentication remains offline and unverified.
* C03 (65519a2) — attached Socket.IO to the existing events listener and awaited the named search export. The browser still searches its building cache from the organizer API. Uppercase database IDs map to lowercase SVG IDs, then to archive path nodes. Existing sample start coordinates replace GPS by default. Only the Computer Engineering route was exercised end to end.
* C04 (da7f457) — used the existing current_status contract as the simulated occupancy source. Added two organizer reads for the original controls. Disabled random fallbacks, browser alert permission requests and unsupported prediction controls in the crowd page. Preserved the original SVG, status calculation, analytics SQL and two service boundaries. Enabled read-only transaction defaults for both demo application pools. The local scenario command has a separate writable connection.
* Startup verification revealed a missing event title due to event_name versus event_title, and a map zoom handler running before the SVG existed. Added a title fallback and deferred label updates until overlay initialization. Popup values now follow the latest data. No visual redesign, publishing, deployment or upstream modifications.

Gate C reached at 06:30 UTC after about 9 minutes of Phase C. Final build, local API and Chromium checks passed. Traffic restored to normal. Await approval before Phase D.

## Phase D — Gate C approved, December 26

Started at 05:13 UTC from 3789d5c. Restarted the existing isolated PostgreSQL instance and ran node demo/run.cjs reset for the new synthetic day. Compared the original Phase B pages and normal-traffic application at 1440 × 900 and 390 × 844. Kept the original architecture, assets, routes, color palette and dashboard structure.

* a3a02e8 — corrected the nested logo path, adjusted menu breakpoint and phone headline, kept the synthetic source notice above the map, handled Leaflet resize and fitted the crowd controls and legend.
* 318a824 — constrained dashboard widths and separated the drawer from the header. Added chart building IDs and time units. Prevented stale values after changing a filter or losing the analytics API. The original Get Data button retries requests.
* 2acc2a9 — isolated the Back link from profile CSS, returned phone users to the events list, distinguished no matches from an empty schedule and cleared errors on retry. Kept the read-only demo from prompting for interest writes. Ratings and interest writes remain unavailable. The optional VITE_DEMO_READ_ONLY switch controls presentation only and defaults to true.
* Homepage loading check — the archive referenced an absent /images/university-campus.jpg. Reused its campus photo FOEdroneView-scaled.jpg as the poster and kept the original muted video with inline playback.

[Gate D review](gate-d/README.md) contains private diagnostic images. No Phase E portfolio capture, public distribution or deployment.

Gate D reached at 05:24 UTC after approximately 11 minutes. Production build and both browser checks passed. Awaiting review before Phase E.

## Phase E — Gate D approved, December 27

04:43–04:46 UTC. Restarted the disposable database, replaced the synthetic schema for the current day, ran npm run build and served the production bundle with Vite preview. Started the original services independently. Ran the original database probe with demo settings, demo/check.cjs, scripts/phase-d.py and scripts/phase-e.py. [Results](TEST-REPORT.md) include the unresolved report failure. Preserved nine PNGs and a silent browser recording. Returned traffic to normal. No changes to approved application code.

## Phase F — private review drafts, December 27

04:46–04:49 UTC. Prepared README, historical architecture notes, engineering case study and private portfolio drafts. Used the short silent browser recording for the media deliverable. No external distribution. Final approval pending for factual wording, personal attribution, screenshots and recording. Permission to publish remains separate.

## 28 December · Owner-approved G–J extension

Continued from private backup 99ac1d2 on restore/final-completion. The separate snapshot and its evidence remain intact. [Change history](../CHANGELOG.md) records individual implementation decisions. The previous read-only application restriction now applies to the visitor events service. The unified API is the authenticated writer. Its legacy direct administration, approval, upload and raw visit routes are disconnected. The private fixture administrator approves read-only organizers. Visitor sessions are independent.

The original attendance file stubs remain historical code outside the active router. Filtered reports are streamed from visit logs. Local boards store text, apply memory moderation and never send mail. Capacity edits keep original map keys fixed. The CLI supports arrivals, departures, isolated crowding and event participation. [Provenance](PROVENANCE.md) explains the restored EMA method. [Test record](TEST-REPORT.md) separates old failures from new results.
