# PeraVerse — Smart Exhibition Management & Crowd Balancing System

> **R2 update · 30 December 2026** — [Live validation and handoff](PHASE-R2-HANDOFF.md) · [Walkthroughs and screenshots](docs/PHASE-R2-ASSET-INDEX.md). Earlier results below retain their original scope and status.


> [Historical Phase R handoff](PHASE-R-HANDOFF.md) · **Partial at that revision**. Event links, persisted navigation and admin tools are implemented on the private branch. Only isolated graph and resolver checks ran. Use Phase J for validated footage. Live regression, restart and capture remain open.

University of Peradeniya · CO227 E21 · EngEx 2025 · **Private restoration for review**

A visitor searches for a robotics exhibit and follows a route to Computer Engineering. An organizer checks occupancy at Drawing Office 2. The two views depend on work from several component teams. This project shows how the integration team connected those systems and how the web experience was recovered locally in 2026.

[Final handoff](FINAL_HANDOFF.md) · [Walkthrough](showcase/final/walkthrough.mp4) · [Gallery and clips](docs/SHOWCASE-ASSET-INDEX.md) · [Engineering case study](docs/INTEGRATION-CASE-STUDY.md)

![Active route through the original campus graph](showcase/final/route.png)

![Organizer overview with synthetic activity](showcase/final/overview.png)

## What runs

The React 19, TypeScript and Vite 7 frontend retains the EngEx branding, campus artwork, Leaflet routing UI, event cards and organizer dashboard. Two Express 5 applications preserve the November consolidation. Events on 3036 serves the schedule, SVG, search, Socket.IO and heatmap. The unified server on 5000 handles organizer and visitor accounts, management, feedback, community boards, analytics and streamed CSV/PDF using PDFKit and csv-writer. PostgreSQL on 55432 provides one disposable schema. See the [three editable architecture diagrams](docs/ARCHITECTURE-2025.md) and [API contracts](docs/API-CONTRACTS.md).

The restoration replaces expired external services, participant data and hardware with local accounts and synthetic entry/exit replays. The experimental EMA is an arithmetic demonstration. Its accuracy is unknown. This workspace does not establish the exact exhibition deployment.

## Run privately

Use Node 24.22.3, npm 11.19.1, Bash, curl and a dedicated loopback PostgreSQL instance. First follow the [database and configuration guide](docs/DEPLOYMENT-GUIDE.md). Set both ignored backend .env files from their examples with fresh local values.

```sh
npm ci --ignore-scripts --no-fund --no-audit
(cd backend/events && npm ci --ignore-scripts --no-fund --no-audit)
(cd backend/unified-backend && npm ci --ignore-scripts --no-fund --no-audit)
node demo/run.cjs reset
npm run build
bash demo/start.sh
```

Reset replaces the pv_synthetic schema. Skip it on a warm restart. Open http://localhost:5173 and /dashboard/overview. Use the [local fixture and scenario guide](demo/README.md). Open Crowd Management and select Drawing Office 2. From a second terminal run `node demo/run.cjs peak`, wait for the next poll and refresh the dashboard. Expect 182 active and 186 visits. Return to 62 active with `node demo/run.cjs normal`. Other scenarios are crowded, arrivals, departures and participation.

## Verification and limits

The [test record](docs/TEST-REPORT.md) includes 14 passing integration groups, a socket route to node 92 and six responsive regression routes. Attendance downloads now pass for all six scenarios. The [Phase E evidence](showcase/phase-e/README.md) preserves the earlier state. Browser automation resets synthetic data. Run only on a disposable instance.

No building creation, live devices, outbound messages, image generation, public hosting or production security certification. Legacy read endpoints expose synthetic aggregates locally. [Known limitations](docs/KNOWN-LIMITATIONS.md) · [Technical report](FINAL_TECHNICAL_REPORT.md)

## Origins and credit

Ravindu Ashan, Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman worked on integration, testing and deployment under Ms. Yasodha Vimukthi. The collaborating teams developed the individual components. [Official project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/) · [University source](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) · [Historical architecture and component credits](docs/ARCHITECTURE-2025.md)

This private snapshot excludes upstream history, credentials and historical visitor seeds. The exact deployed revision and provider remain unverified. Redistribution rights for code, logos, photographs, video and screenshots are unresolved. Obtain applicable team and university permissions before publication. [Provenance](docs/PROVENANCE.md) · [Restoration log](docs/RESTORATION-2026.md)
