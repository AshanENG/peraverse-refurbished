# Private exhibition rehearsal

See the [installation and troubleshooting guide](../docs/DEPLOYMENT-GUIDE.md) for dependencies, the database and ignored environment files. Use http://localhost:5173. The demonstration is local, UTC and synthetic. Never use personal data. The A–F baseline was read-only. The final branch enables authenticated writes in the isolated schema.

## Startup

After configuring PostgreSQL and both services, use the following commands from the root.

```sh
node demo/run.cjs reset
npm run build
bash demo/start.sh
```

**Reset deletes and recreates pv_synthetic in peraverse_demo**, including all demo accounts and edits. The organizer fixture is **demo@example.invalid** with password **DemoOnly-227**. It is a public test fixture within this private repository. Never reuse it elsewhere. A reset invalidates old sessions. Use the same browser tab for an authenticated walkthrough. Visitor sign-up accepts fictional lowercase addresses ending in @example.invalid. No email is sent.

## Demonstrate

1. From Events open Campus Robotics. On the Phase R branch try Navigate, then confirm directions on the selected sheet. For the original manual flow, on the Map search robotics, choose Computer Engineering and select Navigate. The starting position is simulated. The original route ends at node 92.
2. Select Drawing Office 2 in Crowd Management. Compare the current noon snapshot to its history and the experimental 12:15 estimate. Use /dashboard/overview to see check-ins and visits. The administrator can approve synthetic organizers. Approved readers cannot modify management records.
3. In a separate terminal run one scenario. Wait a polling cycle on the crowd screen and use Get Data on the dashboard. Select Attendance details to review the same building ID and download CSV or PDF. Refresh the preview after changing traffic. The reports query live data at download time.
4. Create a visitor at /auth, save Technology, open Recommended Events and mark interest. Rate an event. Submit a fictional text memory. Sign in as the organizer and approve it before checking the public board. Notifications remain inside this application.
5. End with normal traffic or reset to remove all edits. After midnight reset to refresh the day and schedule.

| Command | Campus active | B13 active | B13 visits | Meaning |
|---|---:|---:|---:|---|
| node demo/run.cjs normal | 831 | 62 | 66 | Reference state |
| node demo/run.cjs peak | 2,595 | 182 | 186 | Campus peak |
| node demo/run.cjs crowded | 951 | 182 | 186 | B13 peak alone |
| node demo/run.cjs arrivals | 841 | 72 | 76 | Ten arrive at 11:35 |
| node demo/run.cjs departures | 831 | 62 | 76 | The same ten leave at 11:55 |
| node demo/run.cjs participation | 831 | 62 | 66 | Twelve active entries linked to Design Studio |

These totals assume unedited seed capacities and schedule. Four visitors at B13 return after earlier 25-minute stays. Each scenario transaction regenerates logs, status, daily totals and attendance links. It leaves account interests and feedback intact. No device or personal tracking is used. The archived event badges follow actual wall time. Traffic and participation refer to the fictional noon snapshot.

## Checks

Run serially on the disposable demo. Integration and browser tests reset data. Do not run against retained edits. The browser uses Chromium at /usr/bin/chromium, Python 3.12 with Playwright 1.62.0, and pdftotext from Poppler. Media recording needs FFmpeg with libx264.

```sh
python scripts/integration.py
node demo/check.cjs
python scripts/phase-d.py
python scripts/showcase.py
```

For a fresh recording, set CAPTURE=1 and OUT to a new empty destination path that does not yet exist, for example `OUT=/tmp/peraverse-review CAPTURE=1 python scripts/showcase.py`. Do not rerun prior phase capture scripts over their checked-in galleries. [Test results](../docs/TEST-REPORT.md)


Phase R startup initializes the separate navigation schema. See [backup, rollback and graph reset](../docs/NAVIGATION-ARCHITECTURE.md). Always use a disposable local database. Live verification is pending.
