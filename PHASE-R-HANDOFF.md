# Phase R handoff · partial

> **R2 update · 30 December 2026** — [Live validation and handoff](PHASE-R2-HANDOFF.md) · [Walkthroughs and screenshots](docs/PHASE-R2-ASSET-INDEX.md). Earlier results below retain their original scope and status.

Private [AshanENG/peraverse-refurbished](https://github.com/AshanENG/peraverse-refurbished/tree/restore/personal-contributions), branch restore/personal-contributions. Based on restore/final-completion at c9968e56164b2e3019bf6f4478463b2fbbf93dfe. Use the branch history for the packaging commit. No main merge or release. Keep Phase J for the verified demonstration.

## Delivered
[17 attribution records](docs/PERSONAL-CONTRIBUTION-AUDIT.md) including three merges. Implementation references are 6e343b0 for storage, 603463c for routing, e574f4a for event links, f3f091e for admin tools, 5750c79 for startup and checks, 1358c85 for live harnesses and cfb537f for cleanup and path checks. J's unified launcher, event writer, catalog and traffic services are retained by source inspection. Runtime equivalence remains open.

The [graph](docs/NAVIGATION-ARCHITECTURE.md) expands J's 94/100 to 98 nodes and 105 edges, preserving the historical expansion and correcting inconsistent endpoints. 23 of 34 venues have assignments. Eleven lack confirmed routes. [Event flow](docs/EVENT-TO-MAP-INTEGRATION.md), [visualizer](docs/NODE-VISUALIZER.md) and [building editor](docs/BUILDING-EDITOR.md) include operating limits. Admin tools are integrated adaptations. Map labels and zones do not rename canonical records.

## Start and restore
Follow [local installation](docs/DEPLOYMENT-GUIDE.md) for locked installs and fresh ignored environment files. Loopback PostgreSQL peraverse_demo on 55432 only. On a new disposable database initialize with `node demo/run.cjs reset` once. This replaces pv_synthetic and sessions. Skip on a warm start.

```sh
node demo/run.cjs graph-init
node demo/run.cjs graph-check
node demo/run.cjs graph-backup
npm run build
bash demo/start.sh
```

Use http://localhost:5173/events → Campus Robotics → Navigate → Computer Engineering → Navigate. The starting point is simulated. Use the local [demo fixture](demo/README.md) at /dashboard/navigation. Expected service ports are 3036 and 5000. No live URLs were verified. Stop with Ctrl+C. Graph backup refuses to overwrite a file for the same revision. Keep the original and skip duplicate backup after confirming its revision.

In another terminal use `node demo/run.cjs peak` then `node demo/run.cjs normal`. Neither should touch navigation. For graph rollback alone substitute the saved integer for N in `node demo/run.cjs graph-restore N`. Inspect graph-check first to protect intervening edits. Use `node demo/run.cjs graph-reset` only to intentionally replace the graph with the reviewed seed on a disposable database.

## Verification and portfolio
[59 isolated cases passed in two groups](docs/PHASE-R-TEST-REPORT.md). No shell or browser was available. Build, database, service authorization, regression, restart, visual review and media capture remain unverified. Actions skipped because included minutes could not be verified. Follow the test report commands before presenting this branch. [Asset register](docs/PHASE-R-ASSET-INDEX.md) documents the missing captures. The [private documentation ZIP](showcase/phase-r/PeraVerse-Phase-R-Review.zip) contains no media. Sign into GitHub with repository access and choose Download raw file. Alternatively use the individual Markdown files.

Retain the old clip only for manual search. Replace it in any direct-navigation claim with a new continuous take after validation. Credit Ravindu Ashan for integration and the documented prototype, corrections and tool work. Credit partner teams for component implementations and routing. Distinguish post-exhibition work and restoration UI from the unconfirmed live deployment. No paid execution requested. Resolve uncertain venue assignments with campus evidence before enabling them. Public release and third-party rights require separate review.
