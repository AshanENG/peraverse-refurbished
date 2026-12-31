# PeraVerse · Final private handoff

> **R2 update · 30 December 2026** — [Live validation and handoff](PHASE-R2-HANDOFF.md) · [Walkthroughs and screenshots](docs/PHASE-R2-ASSET-INDEX.md). Earlier results below retain their original scope and status.


> [Phase R handoff](PHASE-R-HANDOFF.md) · **Partial**. Event links, persisted navigation and admin tools are implemented on the private branch. Only isolated graph and resolver checks ran. Use Phase J for validated footage. Live regression, restart and capture remain open.

**28 December 2026 · Technical implementation stopped after Phase J**

The integrated web demonstration is ready for a private rehearsal. It runs the restored November frontend and two backend hosts with a dedicated synthetic database. The earlier minimum showcase now includes authenticated administration, visitor accounts, event editing, consistent attendance reporting, moderated community content, a documented crowd estimate and six repeatable scenarios. No public release, university modification or merge was made.

## 1. Scope and status

**Estimated 95% of the requested private showcase scope.** This judgment reflects complete primary journeys and verification, with partial secondary functionality and portability. It is not a measure of historical production parity. No further coding is needed for the tested demonstration or to start editing the supplied media.

| Phase | Estimate | Evidence or boundary |
|---|---:|---|
| A · audit | 100% | Pinned source comparison and technical audit |
| B · isolated baseline | 100% | Sanitized import, archived startup failures |
| C · core integrations | 100% | Schedule, SVG routing, overview and shared occupancy verified again |
| D · UI refinement | 100% | Approved review set retained, responsive regression passed |
| E · baseline evidence | 100% | Original gallery and recording preserved |
| F · private documentation | 100% | Case study and historical drafts delivered. Publication is outside this handoff. |
| G · functional coverage | 90% | Primary administration, reports and visitor flows work. External media and nonattendance reports excluded. |
| H · test coverage | 95% | 23 passing functional groups. Secondary edge cases and other browsers untested. |
| I · technical readiness | 90% | Reinstall, startup, scoped security review and advisory checks completed on one host. |
| J · evidence | 100% | Verified media, engineering documentation and private review bundle |

## 2. Application and architecture

The [technical report](FINAL_TECHNICAL_REPORT.md) maps the historical implementation to the new adapters. [Mermaid diagrams](docs/ARCHITECTURE-2025.md) cover September distribution, November consolidation, today's private topology, data flows and relationships. The [API map](docs/API-CONTRACTS.md) lists permissions, fields and ports.

React 19, TypeScript, Vite 7, Leaflet and Chart.js remain in the web interface. Express 5 on Node 24 hosts 3036 for events, SVG search, Socket.IO routing and heatmap reads, and 5000 for the unified organizer and authenticated write adapters. PostgreSQL on 55432 serves pv_synthetic. Auth uses bcrypt and JWT. Attendance uses csv-writer and PDFKit. The visitor service reads commits from the same schema. There is no background duplication of event records.

**Restored paths.** Visitor registration, profile categories, event search, discovery, recommendations, interest, feedback, text memory submission and voting. Organizer registration, approval and revocation, reader restrictions, event CRUD, capacity updates, feedback, local notices, memory moderation, analytics, building drilldown and CSV/PDF. Standalone mobile and kiosk recovery were excluded. The [case study](docs/INTEGRATION-CASE-STUDY.md) credits the integration and component teams separately. Neither the precise exhibition revision nor its hosting provider is established.

## 3. Run and reset

Use the [setup guide](docs/DEPLOYMENT-GUIDE.md) first. Install all three locked dependency trees, prepare the local database, set fresh configuration in ignored files and run the following from the repository root.

```sh
node demo/run.cjs reset
npm run build
bash demo/start.sh
```

Reset replaces the entire synthetic schema. Skip it on warm restart. Open http://localhost:5173 and /dashboard/overview within the running environment. Use the [fixture login and demonstration sequence](demo/README.md). Sessions are tab-local. The session-specific runtime is temporary. There is no hosted site.

The CLI writes synthetic entry and exit logs, occupancy, daily counts and selected event attendance in a transaction. From another terminal run `node demo/run.cjs peak`, then `node demo/run.cjs normal`. Other modes are crowded, arrivals, departures and participation. Check polling on the visitor screen and refresh the organizer metrics. Normal B13 occupancy is 62 with 66 visits. Peak is 182 with 186 visits. The experimental estimate applies a collaborating team's EMA formula to synthetic data. No accuracy claim is made.

## 4. Verification and limits

**27 passing groups** comprise H01–H23, I01–I02 and J1–J2. The separate scope register records two partial and three untested qualifications. [Test procedures and actual results](docs/TEST-REPORT.md) include the earlier A–F failures. The rebuilt branch passed the current attendance checks in all six scenarios. A second browser download for B20 shows 32 visits and 28 active in [CSV](docs/final/attendance-B20.csv) and [PDF](docs/final/attendance-B20.pdf).

The three production dependency scans reported zero known vulnerabilities at review time. Development dependencies still have warnings. Private admin credentials are deliberate fixtures. Do not expose the services. Historical identifiers remain in the private repository. No real participant dataset or live credential was identified in the review. See [limitations](docs/KNOWN-LIMITATIONS.md) and [provenance](docs/PROVENANCE.md).

No live hardware, image uploads or generation, external delivery, automatic device identity, building creation, movement/security reports, cross-browser certification or second-machine verification. No known critical failure was observed in the intended private workflow. This was not a penetration test or a production clearance.

## 5. Preservation and review

- Private repository [AshanENG/peraverse-refurbished](https://github.com/AshanENG/peraverse-refurbished), branch [restore/final-completion](https://github.com/AshanENG/peraverse-refurbished/tree/restore/final-completion).
- Unmodified backup backup/refurbishment-20261227 at 99ac1d2873cd40c8f2512b5a7fb83cea48fab2b9. Main remains at 295f1b58cb5020e7912a8778f2c5047f2649d70a.
- Application and test revision 536197cd647bd828a57a146d06e8b1ed75794421. Evidence commit 4314af5c2ddfa668765c04f4d8f2d437cac2e3e9. The delivery receipt supplies the documentation tip. Verify with `git ls-remote origin refs/heads/restore/final-completion`.
- [Full inventory](docs/SHOWCASE-ASSET-INDEX.md) lists all 39 PNGs, 10 individual silent MP4s and the [79.96-second walkthrough](showcase/final/walkthrough.mp4). Prior galleries are linked separately. [Media checksums](docs/final/media.sha256) cover this delivery.
- The downloadable **PeraVerse-Final-Review.zip** in the shared workspace contains the reports, current diagrams, operational guides, test samples and new media. Extract locally, start with this file and use the relative links. GitHub renders Mermaid in Markdown. Historical source links and old galleries are available from the private branch. No dependencies, environment files or database are needed to review the media.
- For the full running tree, use authorized GitHub access and select the restoration branch before downloading the repository archive, or run `git clone --branch restore/final-completion --single-branch https://github.com/AshanENG/peraverse-refurbished.git`.

## 6. Owner decisions

For portfolio editing, start with the map route, demonstrate normal-to-peak occupancy, then follow one organizer filter through to the report. Label all counts synthetic, retain the simulation disclosure and credit the independent teams. Present the user's role as frontend and backend integration, testing and deployment within the integration team. Treat provider details as recollection. Do not claim authorship of all components or real prediction accuracy.

Before any external use, decide which code, photographs, campus artwork, screenshots, names and recording segments have redistribution permission. Review factual wording and remove identifiers from any release copy. Trailer editing, LinkedIn, CV work, public hosting and merge decisions are separate. No additional feature work is scheduled.
