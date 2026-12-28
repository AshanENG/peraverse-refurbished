# Final technical report · PeraVerse

Private integrated web demonstration · 28 December 2026 · Application revision 536197c

## Outcome

The two November web services and original visitor experience now support a connected exhibition rehearsal. A visitor can register locally, discover an event, mark interest, rate it, submit a text memory and follow a simulated campus route. The organizer can approve a reader, manage the schedule, review feedback and posts, inspect building analytics and download attendance. The demonstration uses only generated accounts and attendance. No original university system was changed or contacted for runtime data.

## Recovery decisions

| Area | Evidence from original or A–F | Present behavior and scope |
|---|---|---|
| Reporting | Archived generators returned filenames, both responses failed with 500 | Existing attendance URL now streams CSV or PDF. JSON preview, building and day validation, empty and error responses. Other placeholder report types excluded. |
| Organizer | Login and overview existed, frontend trusted a storage flag | Original bcrypt/JWT login with session ID recheck and approval status. The fixture administrator manages readers, events, capacities and community content. Readers can inspect data and export. |
| Events | Two potential writers and an inactive synchronization script | Admin changes use the unified server. Visitor list/detail read the same table. Search obtains current building and scheduled event information over HTTP. |
| Buildings | String IDs, SVG keys, graph mappings and editable buildings. Creation and deletion commented out. | Fixed IDs and names, guarded capacity edit, identifier-linked event locations and attendance. Search checks B20 to b20 and the original route ends at 92. |
| Visitors | Supabase signup, identity cookies and unmounted or incompatible integrations | Local visitor login, category preferences, recommendations, interest toggles, one feedback record per visitor/event, moderated text memories, voting and local notices. No personal media or real delivery. |
| Prediction | The integrated chart code lacked a verified forecasting backend. Separate team utility documents EMA. | Deterministic five-minute counts feed a 12-period EMA. Current occupancy and estimated 12:15 values are distinct. Arithmetic verified, accuracy unknown. |
| Virtual inputs | External QR endpoint and missing devices | Scenario script writes the log, status and daily totals in a transaction. Event participation uses real foreign keys to synthetic entries. No additional service or frontend-only occupancy generator. |

## Verification

[Full test matrix](docs/TEST-REPORT.md) and [test outputs](docs/final/) cover the production build and startup, six traffic scenarios, API and Socket.IO contracts, authorization, browser navigation and downloads. The integration harness checks 34 sites against the estimator for six independent replays. Browser downloads were saved and parsed. Earlier evidence is preserved under showcase/phase-b, docs/gate-d and showcase/phase-e. Capture instructions and the final inventory are in the [asset index](docs/SHOWCASE-ASSET-INDEX.md).

## Engineering and safety

The [architecture diagrams](docs/ARCHITECTURE-2025.md), [service map](docs/API-CONTRACTS.md), [case study](docs/INTEGRATION-CASE-STUDY.md) and [provenance](docs/PROVENANCE.md) separate source evidence, recollections and implementation choices. The frontend uses the original navigation and dashboard shell. Incompatible secondary pages use shared local forms. The original integrations remain available for historical review in the backup.

Setup refuses non-demo database settings. Unused legacy routes are disconnected. Server-side role checks protect operations and reports, visitor ownership follows the token, and constrained report filenames avoid file paths. The review covered SQL parameters, inactive remote credentials, local configuration, package advisories, personal identifiers and distribution boundaries. [Reproduction guide](docs/DEPLOYMENT-GUIDE.md) and [known limitations](docs/KNOWN-LIMITATIONS.md) describe assumptions. No production assurance or public permission is implied.
