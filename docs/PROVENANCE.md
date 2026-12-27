# Private restoration baseline

Gate A approved for private restoration in AshanENG/peraverse-refurbished. No redistribution or public asset clearance assumed.

* [November 18 university main snapshot](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) verified by detached shallow fetch. Only working files imported. Original history remains separate.
* [September 21 reference](https://github.com/Thisen2002/final_code/tree/029acecedda8f6e81888a896a6fe1183c55367c9) documents the earlier gateway and separate services. Neither snapshot establishes the deployed version. See TECHNICAL_AUDIT.md for the October comparison.
* Integration team at University of Peradeniya, CO227 E21 — Ravindu Ashan, Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman, supervised by Ms. Yasodha Vimukthi. Component work belongs to the respective collaborating teams.

Of 214 archive files, omitted both .env files, data/index.json (incorrect metadata and contacts), data_thisen.sql (mixed visitor records, seeds and triggers) and notifications_seeds.sql. Retained SQL is reference only. Check trigger definitions separately in Phase C. Replaced embedded Supabase settings with inactive loopback targets, removed database defaults, replaced contact emails, stripped signup settings and disabled SMTP using Nodemailer JSON transport. Added ignore rules and example configuration. Historical setup guides describe upstream behavior only. No original secrets or data are needed for startup.
