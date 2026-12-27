# Automated tests

Run `npm test` after `npm ci`. The suite uses Node’s test runner and tsx. It does not call paid providers or a real Redis instance. Also run `npm run lint`, `npm run typecheck` and `npm run build`.

## `tests/cost-engine.test.ts`

Seventeen cases cover monthly token arithmetic, selection by quality, frontier-only selection, cache write and read pricing, unfavorable cache costs, batch eligibility, non-stacking, absent batch discounts, choosing the cheaper cache option, catalogue coverage, routing share, commitment discounts, reconciliation, percentage validation duplicate model IDs, explicit scenario opt-in and cache hit-rate sensitivity.

## `tests/intake-schema.test.ts`

Two cases accept a valid structured draft and reject out-of-range values or unexpected properties.

## `tests/format-currency.test.ts`

Four cases cover whole dollars, cents, zero and non-finite values.

## `tests/workload-schema.test.ts`

Seven cases cover empty browser workspaces, multiple workloads, duplicate or invalid fields, invalid intake bodies, oversized bodies, a mocked valid provider response and stopping before a provider call when the daily budget is exhausted.

## `tests/report-email.test.ts`

Four cases require consent, reject cross-site writes, fail closed without a trusted production IP and verify that a mocked email failure returns a saved link without putting private contact details in the public snapshot.
