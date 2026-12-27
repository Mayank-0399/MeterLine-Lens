# Retrospective

This is a draft reflection based on the work in the repo. Review the personal details and ratings before submitting.

## 1. Hardest bug

The tricky part was making the discounts add up. Cache and batch savings can overlap, and a cache miss can cost more than regular input. I kept the cost after each step so the breakdown can be checked against the final number.

The engine tests cover overlap, missing discounts, routing and the final capacity step. One test checks that the contributions add up to the total change. Next time I would write a small hand calculation before building the chart.

## 2. A decision I changed

The early plan used Postgres for reports. Redis was already needed for the intake limits, so I used it for report snapshots and separate contact records too. That made the first version simpler to run.

The trade-off is that relational queries are harder. Reports currently have no expiry. Before scaling, I would measure snapshot size and test backups and deletion. A relational store may make sense if reporting needs grow.

## 3. An intake failure

The automated route test sends 21,000 repeated characters. The route returns 400 before calling a provider. It is a synthetic test, and it showed why the server needs its own size limit.

The form keeps the description when intake fails. The user can still enter the values by hand. A real provider failure has not been recorded yet. After configuring the service, I would test a timeout or invalid response and record what happened without keeping private text.

## 4. Using AI tools

Codex helped with implementation, tests, docs and UI work. I checked the code and ran the project checks. A useful lesson was that a polished screen can still hide an unclear assumption.

The calculator keeps its arithmetic in code. AI only drafts the inputs, and the user reviews them. Live service checks and customer interviews still need real evidence.

## 5. Self-ratings

These are suggested ratings to review personally.

- Discipline — 7/10. The plan and commits are useful. The time log has gaps.
- Code quality — 8/10. Typed inputs and tests cover the main paths. Live integrations need verification.
- Design — 8/10. The app has responsive dark themes, charts and keyboard controls. A deployed accessibility audit is still open.
- Problem-solving — 8/10. The cost breakdown and failure handling address important edge cases.
- Product thinking — 7/10. The free calculator is useful on its own. Real customer feedback is still missing.

I would raise these scores only after collecting user feedback and checking the live flows.
