# PeraVerse project context — Phase A handoff

Date: 25 December 2026. CO227 E21, University of Peradeniya. The project was developed for EngEx 2025 (23–27 September 2025). Official [project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/) describes integration, testing and deployment.

## Team and personal contribution

Ravindu Ashan (E/21/039), Thisen Lakdinu (E/21/231), Chamika Uduwaka (E/21/415), Fikry Nuhuman (E/21/138); supervisor Ms. Yasodha Vimukthi. The user confirms personal contribution across **frontend and backend integration**. His recollection: early interoperability problems were handled by communication and shared compatibility agreements with component teams. API, port and deployment problems arose especially during final integration. He is sure the deployment was cloud-based, possibly Vercel or AWS, but exact provider(s), domain and topology are unconfirmed. Do not present these as verified infrastructure details.

Portfolio emphasis: the team's integration, testing and deployment of separately developed components; practical collaboration lessons; actual historical architecture and its evolution. Do not attribute all component development to the integration team or blame individual teams for defects.

## Pinned original sources

- [University archive](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) — November 18 2025; recommended restoration baseline.
- [October/November experiment](https://github.com/Thisen2002/2yp_experiment/tree/0d5430247a04a7229de06f9ed5c3fae1b28b5b73) — November 14 2025; archive contains identical 213 files plus project metadata.
- [Historical September snapshot](https://github.com/Thisen2002/final_code/tree/029acecedda8f6e81888a896a6fe1183c55367c9) — September 21 2025, pre-exhibition; actual deployed version unverified.
- [Separate documentation](https://github.com/cepdnaclk/e21-co227-Peraverse) — incomplete and distinct from executable code.
- [EngEx website](https://engex2025.pdn.ac.lk/); [E21 project listings](https://projects.ce.pdn.ac.lk/co227/e21/).

## Evolution: two historical architectures

September snapshot: React UI; unified Express reverse proxy (8080); dashboard API gateway; separately running authentication, organizer management, building, events, analytics and export services; separate visitor events (3036), map (3001), heatmap (3897). Two dashboard backend variants coexist. Actual proxy code targets gateway 5500 while documentation/default gateway uses 5000; runtime configuration unverified.

October-November snapshot: React/Vite UI (5173 by default); events/maps/heatmap Express host (3036 expected by UI), unified organizer Express host (5000 default); PostgreSQL integration; QR occupancy upstream in Supabase, direct Supabase visitor login; separate reporting/access endpoints. No new architecture migration required for restoration. Document September architecture separately from later consolidation.

## Restoration scope

Integrated web UI only: homepage, maps/search/navigation, events, heatmap, organizer overview and essential management. Kiosk and standalone mobile are not priorities; physical RFID/CCTV unavailable. Recreate only required APIs/data contracts, using local deterministic synthetic demo data. Preserve original architecture and recognizable design; modernize selectively. No live participant data. Maintain provenance, mark all new changes, permission-check before making copied work public.

Read TECHNICAL_AUDIT.md and IMPLEMENTATION_BACKLOG.md before execution. The master plan governs timeboxing and fallback choices.
