# Event to map
R extends the fork's location-based entry. From /events choose Campus Robotics → Navigate. The expected result is Computer Engineering highlighted, with its details visible. Press Navigate on the sheet to request directions from the simulated starting point. No second search. Compare Design Studio B13 and Bridge Challenge B6. Sensor Workshop B17 has no confirmed route. Keep device GPS disabled.

```mermaid
sequenceDiagram
 participant Card as Listing, detail or recommendation
 participant Map as Dashboard and MapExtra
 participant API as Events 3036
 participant DB as PostgreSQL
 Card->>Map: /map?venue=B20&event=ID
 Map->>API: GET /map and /api/venues
 API->>DB: Join catalog and venue keys
 Map->>API: GET /api/events/ID
 Map->>Map: Resolve, check schedule, highlight and open sheet
 Note over Map: Wait for explicit Navigate
 Map->>API: Socket.IO position-update with coords, venue and eventId
 API->>DB: Read saved graph and recheck event
 API-->>Map: Acknowledge route or error
 Map->>Map: Fit route or allow retry
```

The mounted EventsScreen renders its own cards. Directions.jsx provides a separate link that stops click propagation. SingleEventDetailPage and RecommendedEvents share it. The old eventcard component is insufficient as an entry point. Legacy /map?location=Computer%20Engineering uses normalized exact name or alias matching. Repeated query keys, unknown IDs, ambiguous names and stale event combinations fail closed. An empty query retains manual search. Missing assignment disables directions. Open the current event after a venue move. Retry after service recovery. Query changes clear old lines and highlights.

Public GET /api/venues returns catalog information, aliases, SVG, zone, label, exhibits and routable status. GET /api/events and /api/events/:id include building_id. Socket replies carry route with path, snappedAt and routeCoords or an error. Legacy node-based route-update remains compatible. A normal route exposes path IDs but no privileged graph snapshot. Both service addresses come from src/services.ts. See [validation status](PHASE-R-TEST-REPORT.md).
