# PeraVerse portfolio drafts

Private review copy for Ravindu Ashan. Confirm first-person wording, team credit and media permissions before sharing.

## LinkedIn article

### What happens between finding a building and getting directions?

A visitor types “robotics” into an exhibition map. The search finds the exhibit. The building appears. Then the visitor taps Navigate.

For that last step to work, the database, map artwork and route graph have to agree on a destination. In the later PeraVerse source, the Department of Computer Engineering has three identifiers across those components. The database calls it B20, the map calls it b20, and the route graph calls it node 92.

I worked on frontend and backend integration for PeraVerse, a CO227 project at the University of Peradeniya for EngEx 2025. Our team brought together components built by other student teams. Early on, we worked with those teams to agree on how their modules would communicate. I remember API addresses and ports becoming especially important as we brought the services together for deployment.

Revisiting the project in 2026 gave me a way to test those connections again. In the archived version, the campus map could load even when route requests failed. The local restoration connected the original routing server to the same listener as the map API. A browser test now searches for the exhibit and checks that the route actually appears.

A second test compares the visitor heatmap with the organizer dashboard. We can replay a simulated increase in occupancy and check both screens against the same underlying visits. The demonstration uses fictional events and synthetic attendance. Its numbers describe the restored software. Actual EngEx attendance remains unverified.

The question I would ask earlier on my next project is simple. What can a user do only when all our components agree? That is the first workflow I would test together.

I worked alongside Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman, under the supervision of Ms. Yasodha Vimukthi. Credit for the individual systems belongs to the collaborating student teams.

[University project page](https://projects.ce.pdn.ac.lk/co227/e21/Peraverse-integration/)

## Short project description

PeraVerse brought exhibition maps, events, crowd monitoring and organizer analytics into one web experience for EngEx 2025. I contributed to frontend and backend integration within a four-person team. A private 2026 restoration demonstrates the original web workflows using synthetic data.

## CV bullets

- Integrated frontend and backend components for PeraVerse as part of the four-person CO227 team responsible for integration, testing and deployment for EngEx 2025.
- Worked with component teams to align API expectations and troubleshoot service configuration during final integration.
- In a separate 2026 restoration, verified map routing and repeatable occupancy updates across two Express services using synthetic PostgreSQL records for 34 campus buildings.

## Portfolio card

**PeraVerse — Exhibition management and crowd balancing**

University of Peradeniya · Frontend and backend integration · React, Express, PostgreSQL, Socket.IO

Find a robotics exhibit, follow a campus route and compare simulated occupancy across visitor and organizer views. The private demonstration preserves the later 2025 architecture and identifies each 2026 substitution.

Suggested image after clearance — [Campus route](../showcase/phase-e/map-route.png). Caption — Original campus map with a simulated starting point, captured during the 2026 restoration.
