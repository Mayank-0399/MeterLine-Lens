# Retrospective

This draft records the work visible in the repository. Review the first-person reflections and self-ratings before submitting.

## 1. Hardest bug

The hardest issue was keeping the savings calculation internally consistent when several pricing options applied to the same traffic. A simple sum of the advertised discounts would exaggerate the result. Cache pricing can even increase cost when a prefix is written but rarely reused. I checked the intermediate costs and made each lever operate on the traffic that remained after the previous decision. Where a provider did not support stacking, the engine compares the available alternatives.

The cost-engine tests now cover unfavorable cache prices, absent batch discounts, overlapping discounts, routing shares and the final commitment adjustment. A reconciliation test checks that the individual contributions add up to the total change. The experience taught me to make assumptions visible alongside the result. A convincing chart can still mislead someone if the arithmetic behind it is difficult to inspect. I would keep the reconciliation test whenever a new pricing lever is added and compare the intermediate values with a small hand calculation.

## 2. Reversed decision

The first architecture draft proposed Postgres for reports and leads. Once the intake protection used Upstash Redis, I chose to store report snapshots and private lead records through the same service. The immediate product needed random-ID lookups, expiration for contact records and atomic counters. Redis already supported those operations through its REST API, which reduced the number of services needed for the first deployment.

The trade-off is that Redis is less convenient for relational analysis and long-term reporting. Reports now have no expiry, so storage growth and backups need attention. Lead records have a separate index and a 90-day lifetime. If the product later needs complex reporting, durable deletion workflows or extensive customer relationships, I would revisit a relational store. The choice reflects the current workload and should be revisited using measured volume. Before a wider rollout I would measure snapshot size, retention needs and backup recovery time, then compare those costs with a managed relational service.

## 3. Intake failure and recovery

A reproducible boundary failure was a request containing a description of 21,000 repeated characters. The automated intake test sends that synthetic request to the actual route and expects a 400 response before any provider call. This is a test input, not a recorded customer conversation or a live model response. It showed why a character limit in the form alone cannot protect a server endpoint.

The route now bounds the streamed body, validates the parsed description and limits the output tokens. Structured output is checked again against the application schema. Unknown values remain available for review, and the original description is retained when intake fails. The form also keeps the original description available for manual entry. A configured live provider failure has not yet been recorded. Before release I would test a representative description with missing token counts and record the actual response and any correction with sensitive details removed.

## 4. AI coding tools

Codex assisted with implementation, tests, documentation and the visual redesign. I used the repository files and command results to verify changes. The tool was useful for finding related components and keeping the interface, API and documentation aligned. I still needed to inspect the calculation assumptions, privacy boundaries and the behavior when services were unavailable.

One concrete mistake caught during the redesign was an outdated README that described an illustrative three-model prototype even though the repository contained a larger priced catalogue and a working editor. I replaced the stale description and documented the actual services. I also checked the production build after changing the intake panel markup. Generated code and prose can sound complete while missing a dependency or describing an earlier state. Passing tests help, but they do not verify live email delivery, provider access or customer interviews. For that reason I kept the release checklist explicit about external verification and the evidence that still needs a person.

## 5. Self-ratings

These are provisional ratings for the candidate to review. **Discipline 7/10** reflects the checklist and meaningful commits, with gaps in actual hours and daily records. **Code quality 8/10** reflects the typed schemas, deterministic engine and automated checks, with live integration testing still outstanding. **Design sense 8/10** reflects the responsive dark themes, clear hierarchy and reduced-motion support, with a deployed accessibility audit still needed.

**Problem-solving 8/10** reflects the sequential savings calculation, failure handling and shared rate limits. **Product thinking 7/10** reflects the useful free workflow and optional handoff, with customer discovery still unverified. The next improvement is to collect real interview evidence and measure how people use the results. These scores describe the current implementation and should change if the candidate’s own assessment or further testing provides better evidence. I would prioritize a real user session and a deployed accessibility check before raising the design or product scores. I would also measure whether people understand the assumptions before changing these ratings.
