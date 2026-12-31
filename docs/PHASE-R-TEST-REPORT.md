# Phase R verification ledger

> **R2 update · 30 December 2026** — [Live validation and handoff](../PHASE-R2-HANDOFF.md) · [Walkthroughs and screenshots](../docs/PHASE-R2-ASSET-INDEX.md). Earlier results below retain their original scope and status.

Baseline c9968e5. Implementation through cfb537f. Remote GitHub source was available. The selected cloud executor failed before shell startup. No local worktree, listener, Node, PostgreSQL, Chromium, ffmpeg or actual reset could be inspected or run. No billing entitlement was verifiable, so no Actions job was requested. No existing H–J success is counted as R.

Two isolated V8 groups passed, 59 successful cases and zero failed cases. The first executed the test body with the reviewed model, resolver and JSON fixture injected, excluding Node imports and substituting get/getAll for decoded parameters. The second executed the extracted original shortest-path functions with unit weights. These results do not cover Turf or the surrounding runtime.

| ID | Preconditions and procedure | Expected | Actual and evidence | Result |
|---|---|---|---|---|
| G01–03 | Load seed, validate endpoints, geometry, keys, assignments and four named destinations | 98 nodes, 105 links, 95 connected, 23 assigned | Matched, 6 checks in [core](phase-r-core.txt) | PASS |
| V01–05 | Resolve stable key, normalized alias, absent, conflicting and invalid inputs | Select one valid target or reject | Matched, 10 checks in core | PASS |
| N01–07 | Add, move, link, bend, unlink, remove and try invalid edits | Reversible edits and rejection of invalid dependencies | Matched, 11 checks in core | PASS |
| B01–04 | Change B20 assignment, clear it, try occupied, isolated and unknown IDs | Accept valid states and leave seed unchanged | Matched, 6 checks in core | PASS |
| P01–26 | Start at node 0 and trace every assigned endpoint and three isolates | 23 valid chains, three unreachable | [26 matching path cases](phase-r-paths.txt) | PASS |
| S01 | Inspect private refs, changes and source against J | Preserve earlier assets and isolate new changes | Remote comparison available, no local tree | PARTIAL |
| L01 | Fresh synthetic reset, request graph as anonymous, visitor, reader, revoked and admin | 401, 401, 403, 401 and success respectively | No live DB | NOT TESTED |
| L02 | Seeded graph, save and reread edits, stale version and traffic replay | Conflict or validation error for invalid writes, unchanged graph after replay | No live DB | NOT TESTED |
| L03 | Create event, change venue on 5000, read 3036 and delete | New building key on detail, deletion visible | No services | NOT TESTED |
| W01 | Seeded Campus Robotics listing → Navigate → sheet → Navigate | Highlight b20 then draw route without search | No browser | NOT TESTED |
| W02 | Admin inspects coordinate and saves 93 then 92 | Correct endpoint after each save | No browser | NOT TESTED |
| W03 | Detail, Workshop alias, mobile Library, reload, invalid ID and Back | Correct selection, route and safe errors | No browser | NOT TESTED |
| M01 | Restart launcher after edit, compare graph-check, reopen visitor map, rollback and graph-reset on disposable copy | Revision survives restart, original returns | No process control | NOT TESTED |
| M02 | Move event in organizer UI, open stale and new links, check recommendations, manual search and B17 | Stale selection refused, current venue highlighted, B17 unavailable | No browser | NOT TESTED |
| M03 | Disconnect 3036, retry, inspect SVG and route while zooming and panning at 390, 768, 1366 and 1920 widths, check console and network | Recovery, no stale route, readable and aligned | No browser | NOT TESTED |
| M04 | Run production build, previous integration and showcase suites, review CSV/PDF, analytics, heatmap, traffic, authentication, reader, visitor and event workflows | No J regressions | No runtime, no baseline failure comparison possible | NOT TESTED |
| M05 | Review captures, frame continuity, readability and absence of sensitive data | Clean clips and manifest | No captures | NOT TESTED |

## Reproduction
Use the [handoff](history/PHASE-R-HANDOFF.md) first. Run from repository root, sequentially. Use a separate disposable database with no other writers. The live and prior suites reset synthetic records. Start with seed graph and record the revision. Failure mid-test can leave edits behind. Inspect the current revision before any rollback. The browser harness checks only selected outcomes. Manually complete M01–05. Python requires enabled assertions, Playwright, its video encoder, Chromium, pdftotext and for media FFmpeg with ffprobe.

```sh
node scripts/phase-r-core.mjs
node scripts/phase-r-paths.cjs
python3 scripts/integration.py
CAPTURE=0 python3 scripts/showcase.py
DISPOSABLE_DEMO=yes python3 scripts/phase-r-live.py
DISPOSABLE_DEMO=yes python3 scripts/phase-r-browser.py
DISPOSABLE_DEMO=yes CAPTURE=1 RUN_ID=take-01 python3 scripts/phase-r-browser.py
```
