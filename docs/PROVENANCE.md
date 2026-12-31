# Sources, attribution and permissions

The repository owner confirms team permission to share the integrated project source and associated assets. That confirmation does not grant downstream users a blanket license. Retain attribution and check the applicable terms for dependencies, institutional marks and third-party media before reuse.

* [November 18 university main snapshot](https://github.com/cepdnaclk/e21-CO227-Peraverse-integration/tree/a8cd9637c5c15d768e2dcaa5d43fcee869d9a16e) verified by detached shallow fetch. Only working files imported. Original history remains separate.
* [September 21 reference](https://github.com/Thisen2002/final_code/tree/029acecedda8f6e81888a896a6fe1183c55367c9) documents the earlier gateway and separate services. Neither snapshot establishes the deployed version. See TECHNICAL_AUDIT.md for the October comparison.
* Integration team at University of Peradeniya, CO227 E21 — Ravindu Ashan, Thisen Lakdinu, Chamika Uduwaka and Fikry Nuhuman, supervised by Ms. Yasodha Vimukthi. Component work belongs to the respective collaborating teams.

Of 214 archive files, omitted both .env files, data/index.json (incorrect metadata and contacts), data_thisen.sql (mixed visitor records, seeds and triggers) and notifications_seeds.sql. Retained SQL is reference only. Check trigger definitions separately in Phase C. Replaced embedded Supabase settings with inactive loopback targets, removed database defaults, replaced contact emails, stripped signup settings and disabled SMTP using Nodemailer JSON transport. Added ignore rules and example configuration. Historical setup guides describe upstream behavior only. No original secrets or data are needed for startup.

## Extension provenance

The starting point is the private backup 99ac1d2. The original university sources were left untouched. The review of the collaborating [predictive analysis component](https://github.com/cepdnaclk/e21-co227-PeraVerse-Heatmap-Predictive-Analysis/blob/ebe36d855f37830ed690a8d238797a883fc49647/backend/heatmap/backend/exhibition-map-backend/utils/emaPrediction.js) found an exponential moving average with a default 12 periods and 15-minute horizon. This supports attribution of the method to that component. It does not prove the deployment used it.

The restoration implements the documented recurrence independently in demoEstimate.js. It takes the mean of the first 12 samples, updates the level by 2/13 of each new residual, adds 0.25 times the last change and rounds to a nonnegative integer. The referenced class sets its initialized flag after replay, so the first update can overwrite the seed. This implementation retains the seed as described in the comments. Five-minute sampling, synthetic logs, local presentation and the arithmetic tests are restoration decisions. The two versions are not claimed to be numerically identical. No historical model weights, production logs or empirical accuracy claims are involved.

G–J adds a local account and publishing adapter, approval rules, streaming attendance reports, simulation cases, tests and media. See the permissions note above. Test addresses ending in example.invalid and demo-only passwords are intentional fixtures.
