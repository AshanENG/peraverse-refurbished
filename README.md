# PeraVerse — Smart Exhibition Management & Crowd Balancing System

University of Peradeniya · CO227 E21 · EngEx 2025 · **Private restoration for review**

A visitor searches for a robotics exhibit and follows a route to Computer Engineering. An organizer checks occupancy at Drawing Office 2. The two views depend on work from several component teams. This project shows how the integration team connected those systems and how the web experience was recovered locally in 2026.

[Watch the walkthrough](showcase/phase-e/walkthrough.mp4) · [Browse screenshots](showcase/phase-e/README.md) · [Read the engineering case study](docs/INTEGRATION-CASE-STUDY.md)

![Original campus map rendering a simulated route to Computer Engineering](showcase/phase-e/map-route.png)

The map uses the original campus graph and a simulated starting point. All visitor records, events and occupancy numbers in the local demonstration are fictional.

## What works

The original React interface runs with the two Express services found in the November archive. The [formal test report](docs/TEST-REPORT.md) covers navigation, routing, events, crowd updates, organizer authentication and responsive layout. **Attendance CSV and PDF downloads fail** because the archived generators provide filenames without creating reports. Hardware and public hosting are outside the demonstration.

## Run privately

Use Node 24, npm 11 and a dedicated local PostgreSQL instance. Follow [setup and demo credentials](demo/README.md) first. The following commands assume dependencies, two ignored backend configuration files and an empty peraverse_demo database have been prepared. Reset replaces the pv_synthetic schema.

```sh
node demo/run.cjs reset
npm run build
```

Start each server in a separate terminal at the repository root.

```sh
(cd backend/unified-backend && npm start)
(cd backend/events && npm start)
node_modules/.bin/vite preview --host 127.0.0.1 --port 5173 --strictPort
```

Open http://localhost:5173. Select Drawing Office 2 in Crowd Management. Open /dashboard/overview in another tab and sign in with the local fixture. Run `node demo/run.cjs peak`, allow a polling cycle and choose Get Data in the overview. Expect 182 active visits in both views. Run `node demo/run.cjs normal` to restore 62. See [reproduction commands and limitations](docs/phase-e/README.md).

Keep all services on loopback. Several legacy API reads are unauthenticated. The demo login, localStorage state and read-only transaction defaults are unsuitable for a public deployment.

## Origins and credit

Ravindu Ashan, Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman worked on integration, testing and deployment under Ms. Yasodha Vimukthi. The collaborating teams developed the individual components. [Official project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/) · [University source](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) · [Historical architecture and component credits](docs/ARCHITECTURE-2025.md)

This private snapshot excludes upstream history, credentials and historical visitor seeds. The exact deployed revision and provider remain unverified. Redistribution rights for code, logos, photographs, video and screenshots are unresolved. Obtain applicable team and university permissions before publication. [Provenance](docs/PROVENANCE.md) · [Restoration log](docs/RESTORATION-2026.md)
