# Automated tests

The assignment requires at least eight automated tests, including at least five cost-engine cases and two cases for validating LLM intake output. Eighteen test cases are now written across three files. They have not been run because dependencies have not been installed in this environment.

## `tests/cost-engine.test.ts`

Twelve cases cover input/output token arithmetic, quality-tier selection, cache pricing, cache price increases, batch eligibility, non-stacked cache and batch behavior, routing share, the commitment discount, a complete savings reconciliation, percentage validation, and duplicate model IDs. The catalogue in this file uses deliberately named example models and rates. It is test data and is not the product pricing catalogue.

## `tests/intake-schema.test.ts`

Two cases cover accepting a valid structured draft and rejecting out-of-range values and unexpected properties.

## `tests/format-currency.test.ts`

Four cases cover whole-dollar formatting, cents, zero, and non-finite inputs.

Run the suite with `npm test` after installing dependencies with `npm install`.
