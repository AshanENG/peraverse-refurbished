# Private API contracts

Use the origins below from http://localhost:5173. All bodies are JSON, including an empty object for DELETE on 5000. A bearer token identifies an approved organizer, admin or visitor. Public reads expose synthetic exhibition data. Errors use HTTP status, with 400 for invalid fields, 401 for an absent or expired session, 403 for unauthorized roles, 404 for missing or protected resources, 409 for duplicates and 415 for the wrong media type.

## Events, maps and heatmap · 3036

| Public operation | Contract and dependency |
|---|---|
| GET /maps/health and /heatmap/health | Process checks. Verify data separately. |
| GET /api/events and /api/events/:id | PostgreSQL schedule. List uses event_title and categories, detail uses event_name, event_categories, interested_count and participants. GET /api/events/:id/status follows the service clock. |
| GET /map | Archived SVG as text |
| GET /api/search?query=robotics | Calls 5000 /api/buildings, maps exhibits and event names to buildingId and svgBuildingId. Archived search has a static fallback. |
| GET /api/buildings and /api/building/B13 | Local building records with traffic. Replaces incomplete GeoJSON stubs. |
| GET /heatmap/map-data | Synthetic demo source with building_id, building_capacity, current_crowd, color and status_timestamp |
| Socket.IO position-update → route-update | A pair of simulated geographic coordinates and an integer graph node produce a path and routeCoords. B20 maps to b20 and destination node 92. |

Visitor event writes here return 405. Legacy sync is dormant. Both servers query one schema, so committed organizer changes appear on the next visitor fetch. No dual-write queue or polling sync job is required.

## Unified API · 5000 under /api

| Route | Access and behavior |
|---|---|
| POST auth/register, auth/login | Synthetic fname, lname, email, password for pending registration. Login takes email and password, returns one-hour JWT and admin flag. No mail. GET auth/session rechecks status and session ID. |
| GET organizers, PUT or DELETE organizers/:id | Admin only. PUT organizer_name and pending, approved or rejected status. Updates rotate the session ID. Seed admin protected. |
| GET events | Approved organizers. Includes schedule, building_id, counts, starts and ends. |
| POST events, PUT or DELETE events/:id | Admin only. Save event_name, description, building_id, starts and ends in HH:MM on the synthetic day and category from Technology, Design or Engineering. Deleting cascades linked interests, ratings and participation. |
| GET buildings and buildings/:id | Public read. Admin PUT buildings/:id takes integer building_capacity from 1 to 1000 at least as large as active occupancy. No creation or deletion. |
| GET crowd, building-history/:encodedName, estimates | Public occupancy, half-hour counts and 37 five-minute samples per building with current and estimate. |
| GET analytics/{total-visitors,total-checkins,avg-duration,repeat-visitors}?buildingId=B13 | Public synthetic aggregates. Visits include exits. Check-ins count open logs. GET analytics/top3-buildings and analytics/visitors-per-building are campus rankings. |
| GET export/attendance/{json,csv,pdf}/{1,2}?buildingId=B13 | Approved organizers only. Omit the ID for campus. JSON preview or streamed attachment with fixed filename parts, MIME type and no-store. Day 2 has no rows. Empty preview is an array, empty downloads return 204. |
| POST account/register and account/login | Visitor name, synthetic email and password. Login uses email and password. A separate visitor token cannot authorize organizer actions. |
| GET or PUT account | Visitor's name and preferences. Recommended events match these categories against the 3036 list. |
| GET account/interests, PUT account/interests/:eventId | Visitor event IDs and idempotent interested boolean. A trigger maintains the event total. My Events is a separate browser bookmark list. |
| PUT account/feedback/:eventId and GET feedback | Visitors upsert one rating from 1–5 and a comment. Organizers read feedback without email. |
| GET notifications or memories | Public text boards. Admin POST title and message, DELETE by appended ID. No external sends, camera access or uploads. |

The CLI owns simulated entry and exit. No browser endpoint accepts arbitrary attendance or raw database writes. See [relationships and flows](ARCHITECTURE-2025.md).

### Community controls

A signed-in visitor can POST account/memories with title and message. Only admin GET moderation includes pending or rejected submissions. Admin PUT moderation/:id sets approved or rejected. PUT account/memories/:id/vote accepts 1 or -1 once per visitor, replacing a prior vote. Public reads include only approved posts and their aggregate scores. Notifications accept a General, Technology, Design or Engineering category. The board filters locally. Both boards support admin deletion.

The simulation links attendance to existing open log IDs at the event building and the simulated time. Changing an event location or times clears those links. Run participation again to recalculate. This metric is separate from the interested count.
