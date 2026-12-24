# Automated tests

The assignment requires at least eight automated tests, including at least five cost-engine cases and two cases for validating LLM intake output. Twenty-one test cases are written across three files.

## `tests/cost-engine.test.ts`

Fifteen cases cover input and output token arithmetic, quality selection, cache pricing, cache price increases, batch eligibility, non-stacked discounts, absent batch discounts, choosing the cheaper of cache and batch, routing share, commitment discounts, savings reconciliation, percentage validation, duplicate IDs, and catalogue coverage. Most cases use example rates. The catalogue coverage case exercises the product catalogue.

## `tests/intake-schema.test.ts`

Two cases cover accepting a valid structured draft and rejecting out-of-range values and unexpected properties.

## `tests/format-currency.test.ts`

Four cases cover whole-dollar formatting, cents, zero, and non-finite inputs.

Run the suite with `npm test` after installing dependencies with `npm install`.
