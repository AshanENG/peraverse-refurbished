# How PeraVerse connected a visitor map to an organizer dashboard

A building on the PeraVerse map has several identifiers. Computer Engineering is B20 in the later database, b20 in the visitor SVG and node 92 in the routing graph. A search can find the right building while navigation still has no destination. That small example captures much of the work involved in integrating an exhibition platform across teams.

## What the team did in 2025

The University of Peradeniya's [CO227 integration project](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/) brought together visitor and organizer software for EngEx 2025. The four-person integration team worked on connecting, testing and deploying components contributed by other teams. Ravindu Ashan describes his own work as spanning frontend and backend integration. He recalls agreeing on compatibility with component teams early, then dealing with API, port and deployment issues during final integration.

The surviving source gives two views of the system. The September snapshot has a reverse proxy and separate services. The later archive has two main Express hosts. October changes to [visit data](https://github.com/Thisen2002/2yp_experiment/pull/2), [search and event details](https://github.com/Thisen2002/2yp_experiment/pull/4) and [service organization](https://github.com/Thisen2002/2yp_experiment/pull/6) occurred after the exhibition. Neither snapshot proves which version ran during EngEx. The team member recalls cloud deployment, but the provider and topology are unconfirmed.

[Architecture diagrams and team credits](ARCHITECTURE-2025.md) · [Technical audit](history/TECHNICAL_AUDIT.md)

## What the 2026 restoration exposed

The following observations come from local tests against the sanitized November snapshot. Each repair preserves the archived application structure. None establishes an event-day outage.

### 1. A healthy HTTP response could conceal a broken route

The map endpoint returned a 161,063-byte SVG. Search nevertheless raised a TypeError, and the Socket.IO handshake returned 404. Express was listening on one HTTP server while Socket.IO was attached to another. The [events entry point](../backend/events/index.js) now awaits the named search function and uses one listening server for both protocols. The [browser adapter](../src/pages/Maps/buildingApi.js) converts string IDs before selecting an SVG element.

The [route test](../demo/check.cjs) received 18 coordinates ending at node 92. The browser rendered the line and both markers. A useful future acceptance test would require a real destination from each component team rather than stopping at service health.

### 2. The same event had two names in the API

The list returned event_title. Details returned event_name. Clicking a populated card opened a detail view with a description and no heading. The [detail component](../src/pages/Events/pages/SingleEventDetailPage.jsx) now accepts either key. This preserved existing response formats at the cost of maintaining a small compatibility rule. A shared event example exercised against both endpoints could catch this earlier.

### 3. Occupancy and visits answer different questions

Dashboard queries count active check-ins from open entry records and visits from daily aggregates. The archive's crowd page also contained independent random values. Without physical inputs, a plausible number on each screen could hide a disagreement.

The [simulator](../demo/traffic.sql) generates visits and derives both aggregates within a transaction. In the normal run, four earlier visits ended before the simulated noon snapshot. Drawing Office 2 therefore shows 66 visits and 62 people inside. Peak traffic produces 186 visits and 182 inside. The heatmap and overview agree on active occupancy across the scenario change. This verifies the software contract while leaving physical sensor accuracy untested.

### 4. Reaching an endpoint does not prove that an export exists

The export widget retained port 5005 after the organizer host consolidated on 5000. Correcting the URL made the request reach the intended controller. The attendance CSV and PDF generators only returned filenames, so both endpoints returned HTTP 500. The report feature remains incomplete. A future export test should open the downloaded file and check its contents against known inputs.

## What I would carry forward

Keep an agreed example for each shared record, name the owner of each write, and test one complete journey whenever an API or deployment address changes. Include the browser, the network protocols and the data result in that check. These are recommendations from the recovery work. The historical record does not establish that the teams ran this test suite or a shared CI pipeline in 2025.

[Observed results](TEST-REPORT.md) · [Private demonstration](../showcase/phase-e/README.md)

## Completion addendum · December 2026

**Verified sources.** The integration group connected components from other teams. The [component register](ARCHITECTURE-2025.md) identifies the map, event discovery, heatmap, predictive analysis, organizer, notification, registration and hardware projects. The September and November snapshots have different service layouts. React and Vite, Node and Express, Socket.IO, PostgreSQL and Supabase clients coexist with separately developed tracking projects. The audit also identifies FastAPI camera-counting code outside the web baseline.

**Recollection.** Ravindu Ashan contributed to frontend and backend integration. He recalls agreeing on interfaces with component teams, then dealing with API, ports and deployment issues late in integration. He recalls cloud hosting, but the provider and exact revision remain unverified.

In his [LinkedIn Projects entry](https://lk.linkedin.com/in/fikry-nuhuman), Fikry Nuhuman describes administering a departmental server over SSH and using shared environment settings to reduce port conflicts. His account supports departmental hosting for at least one server. It does not identify where every service ran or establish the exact exhibition configuration.

**Inference.** A proxy target of 5500 and a 5000 gateway default suggest that deployment needed an override. The discrepancy alone cannot establish an outage or which team configured it. Likewise, several SQL shapes establish different expectations, without identifying the production database count.

**Restoration observation.** The visitor and organizer hosts both included event writes. Organizer report generators returned paths to files that were never produced. A dashboard login flag could not establish API authorization. These were observed during refurbishment. They are not claims about what exhibition visitors experienced.

**Changes and lessons.** We retained the November hosts, used a single event writer and exercised visitor reads against its committed data. Streaming the report removed the path dependency entirely. A filter change from B13 to B20 is checked all the way to extracted PDF text. Separate tests compare visitor interest with actual simulated participation. These examples show why interface agreements should cover identifiers, units, timestamps, identity and ownership as well as endpoint names.
