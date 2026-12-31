# PeraVerse · Exhibition navigation and crowd management

**University of Peradeniya · Computer Engineering · CO227 · EngEx 2025**

A visitor finds Campus Robotics in the event list, taps **Navigate** and sees the Department of Computer Engineering highlighted on the campus map. A second tap draws the route from a simulated starting point. The visitor never has to search for the building again.

[Visitor walkthrough · 13 s](showcase/phase-r/r2-take-02/review/A-visitor.mp4) · [Navigation editor · 45 s](showcase/phase-r/r2-take-02/review/B-editor.mp4) · [University project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/)

![Route to Computer Engineering from the event listing](showcase/phase-r/r2-take-02/screenshots/03-route.png)

> **Local demonstration restored in 2026.** The event schedule, attendance and starting location are simulated. The archived map is unsuitable for real-world directions.

## Integration work

The integration team connected, tested and deployed components developed by several student teams. **Ravindu Ashan** focused on frontend integration and map navigation, with supporting backend work.

- Connected event listings to the campus map and corrected routes to specific buildings.
- Consolidated building mappings and refined map zoom and pan behavior.
- Developed tools to inspect coordinates, edit graph nodes and edges, and assign buildings to destinations.
- Worked on organizer event operations, API gateway compatibility and startup automation.

The September prototype and October follow-up work are documented in the [contribution audit](docs/PERSONAL-CONTRIBUTION-AUDIT.md). The October changes came after EngEx. The restored dashboard integrates the developer tools and adds versioned edits. The exact exhibition deployment remains unconfirmed.

## One destination, three identifiers

For Computer Engineering, the database uses **B20**, the SVG uses **b20** and the route graph uses **node 92**. These identifiers connect the event venue, highlighted building and route endpoint. The restored app checks for venue changes before drawing directions.

![Navigation management showing the campus graph and editing controls](showcase/phase-r/r2-take-02/screenshots/04-overview.png)

The seed contains **98 nodes and 105 edges**. Of 34 buildings, 23 have confirmed node assignments. Directions remain disabled for 11 buildings pending verification. The [editor recording](showcase/phase-r/r2-take-02/review/B-editor.mp4) shows a temporary reassignment, its effect on the visitor route and the return to node 92.

## How the restored web app works

```mermaid
flowchart TD
    Web["React · TypeScript · Vite"] -->|Events and map| V["Visitor API · 3036"]
    Web -->|Accounts and administration| A["Organizer API · 5000"]
    V -->|Building information| A
    V -->|Venue and route reads| D[("PostgreSQL · 55432")]
    A -->|Graph edits and analytics| D
    S["Synthetic attendance replay"] -->|Entry and exit logs| D
```

The November archive groups the backend into two Express applications. Leaflet displays the campus map and Socket.IO carries route requests. Organizers can edit events, inspect attendance and export CSV or PDF reports.

[Historical architecture and component teams](docs/ARCHITECTURE-2025.md) · [Navigation design](docs/NAVIGATION-ARCHITECTURE.md) · [API contracts](docs/API-CONTRACTS.md) · [Integration case study](docs/INTEGRATION-CASE-STUDY.md)

## Try it locally

Follow the [setup guide](docs/DEPLOYMENT-GUIDE.md) first. Install the three locked dependency trees, configure both services with fresh local secrets and prepare a disposable PostgreSQL database. The tested environment used Linux, Bash, Node 24 and npm 11. Keep all services on loopback. The known demo account is unsuitable for public hosting.

**First run only.** The reset command replaces synthetic records, edits and sessions. Skip it on subsequent starts.

```sh
node demo/run.cjs reset
node demo/run.cjs graph-init
node demo/run.cjs graph-check
npm run build
bash demo/start.sh
```

1. Open [Events](http://localhost:5173/events). Choose Campus Robotics, select **Navigate**, then start directions on the map.
2. Use the [local demo account](demo/README.md) to open [Navigation Management](http://localhost:5173/dashboard/navigation). See the [node visualizer](docs/NODE-VISUALIZER.md) and [building editor](docs/BUILDING-EDITOR.md).
3. Select Drawing Office 2 in the dashboard. Run `node demo/run.cjs peak` in a second terminal and refresh. Active occupancy moves from 62 to 182. Run `node demo/run.cjs normal` to restore normal traffic.

![Organizer dashboard showing synthetic attendance](showcase/final/filtered.png)

## Validation and limitations

The [R2 test report](docs/PHASE-R2-TEST-REPORT.md) covers 59 isolated checks, 37 socket cases, 14 integration groups and browser workflows. The browser checks used Chromium and simulated inputs. Physical GPS, actual route accuracy, cross-browser behavior and production load remain unverified.

[Reproduction commands](PHASE-R2-HANDOFF.md) · [Screenshots and clips](docs/PHASE-R2-ASSET-INDEX.md) · [Known limitations](docs/KNOWN-LIMITATIONS.md) · [Documentation index](docs/README.md)

## Credits and reuse

**Integration team** — Ravindu Ashan, Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman. **Supervisor** — Ms. Yasodha Vimukthi.

The collaborating CO227 teams developed the individual components, including the event pages, underlying map and routing logic, heatmap and analytics. See the [university archive](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) and [source and permissions notes](docs/PROVENANCE.md). No blanket license is granted for third-party code, artwork or media.
