# Architecture evidence and credits

These diagrams trace checked-in dependencies. An arrow indicates a call or data dependency. Runtime overrides, physical hosts and production deployment remain unverified.

## September 21, 2025 — pre-exhibition reference

[Historical source](https://github.com/Thisen2002/final_code/tree/029acecedda8f6e81888a896a6fe1183c55367c9) precedes [EngEx](https://engex2025.pdn.ac.lk/) on September 23–27. It contains multiple dashboard variants.

```mermaid
flowchart LR
  UI[React] --> Proxy[Express proxy 8080]
  Proxy --> Gateway[Organizer gateway]
  Proxy --> EV[Visitor events 3036]
  Proxy --> MP[Map and Socket.IO 3001]
  Proxy --> HM[Heatmap 3897]
  Gateway --> D[Dashboard services]
  Gateway --> A[Authentication]
  D --> PG[(PostgreSQL)]
  EV --> PG
```

The proxy targets 5500 for the organizer gateway. The gateway defaults to 5000. Authentication, organizer management, buildings, events, analytics and exports have separate service code. A port override may have reconciled the two defaults.

## November 18, 2025 — restoration baseline

The [university source](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) shares 213 files with the [November 14 experiment](https://github.com/Thisen2002/2yp_experiment/tree/0d5430247a04a7229de06f9ed5c3fae1b28b5b73). The remaining university metadata describes an unrelated project. This README identifies PeraVerse. The original metadata remains untouched upstream.

```mermaid
flowchart LR
  UI[React and Vite] --> E[Events, maps and heatmap 3036]
  UI --> O[Unified organizer API 5000]
  UI --> S[Supabase visitor client]
  E --> O
  E --> Q[QR occupancy upstream]
  E --> P[(PostgreSQL data)]
  O --> P
  O --> M[Approval email]
```

PostgreSQL represents logical data requirements. The original physical database count is unknown. [October PR 6](https://github.com/Thisen2002/2yp_experiment/pull/6) and [PR 8](https://github.com/Thisen2002/2yp_experiment/pull/8) record consolidation after the exhibition.

## December 2026 — private demonstration

The simulator writes only to the isolated PostgreSQL schema. The original events service reads current_status, and organizer analytics read the corresponding visit logs and aggregates. The browser receives synthetic history through two local organizer routes. The map uses simulated coordinates. Visitor Supabase and physical devices are offline. Outbound mail is disabled. [Implementation record](RESTORATION-2026.md)

## Collaborating teams

The [integration team](../README.md#origins-and-credit) worked with separately authored components. The following links credit the wider ecosystem. Inclusion here does not imply every repository was executed or bundled in this restoration.

- [Interactive map](https://github.com/cepdnaclk/e21-co227-Interactive-Exhibition-Map-Peraverse)
- [Event list](https://github.com/cepdnaclk/e21-co227-PeraVerse-Event-List-Page) and [event details](https://github.com/cepdnaclk/e21-co227-PeraVerse-Event-Details-Page)
- [Predictive heatmap](https://github.com/cepdnaclk/e21-co227-PeraVerse-Heatmap-Predictive-Analysis) and [real-time heatmap](https://github.com/cepdnaclk/e21-co227-Heat_map)
- [Organizer frontend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Core-Frontend), [core backend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Core-Backend) and [analytics backend](https://github.com/cepdnaclk/e21-co227-PeraVerse-Organizer-Dashboard-Analytics-Backend)
- [Bookmark and notification system](https://github.com/cepdnaclk/e21-co227-ExpoEvent-Task1-C-Bookmark-and-Notification-System)
- [RFID lifecycle](https://github.com/cepdnaclk/e21-co227-RFID-Hardware-and-Tag-Lifecycle), [registration](https://github.com/cepdnaclk/e21-co227-Registration-Portal), [CCTV counting](https://github.com/cepdnaclk/e21-co227-Smart-Crowd-Monitoring-System-Using-Yolo-And-Deepsort) and [QR tracking](https://github.com/cepdnaclk/e21-co227-QR-AI-Entry-Exit-Tracking-System)
- [Mobile app](https://github.com/cepdnaclk/e21-co227-Crowd-Balance-Mobile-App) and [kiosk](https://github.com/cepdnaclk/e21-co227-PeraVerse-Kiosk-System) — references only unless the integrated web UI directly depends on them.
