# Phase R asset register

> **R2 update · 30 December 2026** — [Live validation and handoff](../PHASE-R2-HANDOFF.md) · [Walkthroughs and screenshots](../docs/PHASE-R2-ASSET-INDEX.md). Earlier results below retain their original scope and status.

Zero new screenshots and zero new recordings. No Phase R media checksums exist. The failed executor prevented browser capture and playback inspection. [Phase J evidence](SHOWCASE-ASSET-INDEX.md) stays separate. Its manual search sequence does not demonstrate direct event navigation.

## Available
- [Core checks](phase-r-core.txt) and [path output](phase-r-paths.txt)
- [Editable graph and persistence diagrams](NAVIGATION-ARCHITECTURE.md) and [event communication](EVENT-TO-MAP-INTEGRATION.md)
- [Contribution evidence](PERSONAL-CONTRIBUTION-AUDIT.md), [test report](PHASE-R-TEST-REPORT.md), [operator guide](NODE-VISUALIZER.md) and [building editor](BUILDING-EDITOR.md)
- Private review ZIP at showcase/phase-r/PeraVerse-Phase-R-Review.zip contains these documents, logs and the handoff only. ZIP entries have CRC checks. No source history, credentials, dependency trees or old footage.

## Planned files, absent from this review
The optional [capture script](../scripts/phase-r-browser.py) targets a new showcase/phase-r/take-NN directory. It refuses an existing take. Keep interrupted raw output private. Review for sensitive content before committing anything.

| Path within take | Target |
|---|---|
| recordings/A-visitor.webm | Continuous listing, selection, directions |
| recordings/B-editor.webm | Inspection, reversible building change, both test routes |
| clips/C-detail.webm, C-workshop.webm, C-mobile.webm | Individual detail, alias and narrow navigation journeys |
| screenshots/01–12 | List, selected destination, route, graph, coordinate, original, reassigned, restored, detail, detail route, workshop and mobile library |
| SHA256SUMS | Generated only after successful capture and decode |

Also capture manual node and edge changes, zoom and pan, EOE, post-restart persistence and event relocation. Use 1920×1080 at 1× and a separate narrow view, clean synthetic data, silent uninterrupted recordings and no overlays. Inspect all frames for transitions, location disclosure and readability. Check durations, decodability and dimensions with ffprobe and ffmpeg. From the take directory run `sha256sum -c SHA256SUMS`. Do not represent planned filenames as delivered portfolio material.
