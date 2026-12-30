# PeraVerse R2 · private engineering handoff
30 December 2026 UTC · [AshanENG/peraverse-refurbished](https://github.com/AshanENG/peraverse-refurbished/tree/restore/phase-r2-validation) · restore/phase-r2-validation

**Runtime validation completed for the isolated showcase.** Start with the [visitor walkthrough](showcase/phase-r/r2-take-02/review/A-visitor.mp4) and [administrator walkthrough](showcase/phase-r/r2-take-02/review/B-editor.mp4). [Asset inventory](docs/PHASE-R2-ASSET-INDEX.md) · [test ledger](docs/PHASE-R2-TEST-REPORT.md) · [contribution audit](docs/PERSONAL-CONTRIBUTION-AUDIT.md) · [architecture](docs/NAVIGATION-ARCHITECTURE.md).

R2 continues 66b15a02d62ff10e5adb456f85bcfa8455b0a289. The first fixes are f381206a82525059de52f9d19b97205ef14cb92b. The main capture used aadce894219608cff105724b617caca26a337064. The final application and four-width regression are 18ebec3d596610e4d28a4880e1e0c5acaafa0909. For the final delivery SHA, check the branch tip with git rev-parse HEAD. Original J and R branches and prior evidence are preserved.

The first take revealed graph markers behind the campus SVG and a narrow-screen endpoint underneath search. Separate Leaflet layers and measured route padding corrected both. A third correction prevents an SVG click after dragging from clearing the route. See the [final pan clip](showcase/phase-r/r2-take-02/review/C-pan.mp4). W01–03 now check real route coordinates and visible geometry. The 59 isolated checks, 37 live socket cases, 14 H groups, one existing showcase journey and L01–03 and W01–03 passed. M01–05 are acceptance reviews with overlapping evidence. See the report for scope and reproduction limits.

## Private rehearsal
Use [deployment prerequisites](docs/DEPLOYMENT-GUIDE.md) with a new, exclusive, loopback-only PostgreSQL cluster. Use peraverse_demo on 127.0.0.1 port 55432, dedicated pv_demo owner, DEMO_MODE=true and fresh ignored configuration in both services. Leave device GPS disabled. Check the cluster data directory and absence of other writers first. Commands below run from the root. The reset command replaces synthetic records and sessions. Omit reset on a warm start.

```sh
node demo/run.cjs reset
node demo/run.cjs graph-init
node demo/run.cjs graph-check
node demo/run.cjs graph-backup
npm run build
bash demo/start.sh
```

Keep the ignored navigation-N.local backup outside the repository. Record revision N. The CLI uses database snapshots for rollback. Stop the launcher with Ctrl+C. Use http://localhost:5173/events → Campus Robotics → Navigate → Computer Engineering → Navigate. Visitor service 3036 and organizer 5000 share PostgreSQL. Use the private synthetic fixture described in demo/README.md for /dashboard/navigation. Test edits only on a disposable copy.

```sh
node demo/run.cjs peak
node demo/run.cjs normal
node demo/run.cjs graph-check
```

After confirming no intervening edits, replace N with the saved revision in `node demo/run.cjs graph-restore N`. Only use `node demo/run.cjs graph-reset` to deliberately return the navigation schema to the reviewed seed. Both append a revision. Ordinary traffic does not replace graph state.

## Sequential verification
Install Python Playwright, Chromium, Playwright's matching FFmpeg encoder, pdftotext and system FFmpeg with ffprobe. Keep Python assertions enabled. Use a second terminal in the project root. Do not run concurrent writers. The integration, showcase and live suites replace demo records.

```sh
export DISPOSABLE_DEMO=yes
node scripts/phase-r-core.mjs
node scripts/phase-r-paths.cjs
python3 scripts/integration.py
CAPTURE=0 python3 scripts/showcase.py
python3 scripts/phase-r-live.py
python3 scripts/phase-r-browser.py
node scripts/phase-r2-routes.cjs
python3 scripts/phase-r2-socket.py
python3 scripts/phase-r2-pan.py
node demo/run.cjs reset
python3 scripts/phase-r2.py roles
python3 scripts/phase-r2.py views
python3 scripts/phase-r2.py before
```

Record the printed revision. Stop and restart bash demo/start.sh without reset. Replace N below with that revision. The after check returns B20 to 92. For a new capture use an unused RUN_ID. Capture and media processing refuse existing outputs.

```sh
python3 scripts/phase-r2.py after N
CAPTURE=1 RUN_ID=r2-take-03 python3 scripts/phase-r-browser.py
python3 scripts/phase-r2-media.py showcase/phase-r/r2-take-03
```

Set R2_SHOTS to a fresh, existing output directory for supplemental views and after screenshots. Keep backups and raw failed takes private. Recheck graph-check after any interrupted test.

## Portfolio boundary
Use A for the event-to-map integration scene. Keep earlier manual search footage for a separate search scene. B demonstrates a restored developer workflow, its temporary test destination and rollback. Ravindu Ashan's role was primarily frontend integration, event-to-map navigation and corrections, with supporting backend integration. The September prototype, October post-exhibition work and later restoration are distinct. The CO227 collaborating teams retain credit for events, campus map, underlying routing algorithm, analytics and other components. Dashboard embedding, versioning and synthetic data are later adaptations. No proof of the exact EngEx deployment, physical route accuracy or authorization for redistribution. Eleven unconfirmed assignments remain disabled. No further engineering decision is needed for this private demonstration. Keep public review separate.

## Review package
Sign into GitHub with repository access. On this branch open showcase/phase-r/PeraVerse-R2-Review.zip and select Download raw file. Download the adjacent .sha256 and run `sha256sum -c PeraVerse-R2-Review.zip.sha256` before extracting. Open this handoff in the extracted root. Media and diagrams use relative links. Further repository references require private GitHub access.
