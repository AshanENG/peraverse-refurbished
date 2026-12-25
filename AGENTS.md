# Agent instructions for PeraVerse refurbishment

- Start by reading PROJECT_CONTEXT.md, TECHNICAL_AUDIT.md, IMPLEMENTATION_BACKLOG.md and MASTER_PLAN.md.
- Goal: portfolio demonstration of original 2025 integration engineering, not a newly architected product.
- Preserve upstream repos; no writes, deletion, history rewrite or deployment to original systems.
- Use pinned university snapshot as baseline; reference September archive for historical evidence.
- New private project repository (proposed peraverse-refurbished), only after confirming identity/owner and rights. Never blindly fork or import secret-bearing history. No publish without approval.
- Never reuse original credentials, probe protected old cloud services, leak secrets or use historical participant PII. Inspect source and seeds before publishing; generate fresh demo-only configs and data. Replace tracked .env with placeholders.
- Preserve original service boundaries and business logic. Fix compatibility at integration boundaries, preferably through the smallest documented adapter. Do not introduce a new platform or rebuild stand-alone hardware/mobile/kiosk systems.
- Prefer original frontend and archives. Fix only material problems; ask before major redesign.
- Prioritize homepage, map, event list/details, crowd heatmap and organizer overview. Reports and secondary flows are conditional.
- Label synthetic and simulated content explicitly; no fabricated historical attendance, deployment claims, or test status.
- Timebox: 8-hour total project target; start actual implementation with isolated startup (Phase B). If blocked, use the documented fallback ladder. Record elapsed time and choose viable scope with user.
- Verify with actual commands and screenshots. Log each test as PASS/PARTIAL/FAIL/NOT TESTED. Record exact exceptions and substitutions.
- Track concise, incremental commits and restoration changelog; separate mutable restoration work from historical provenance.
- Ask user before significant scope changes, new public repositories/deployments or publication.
