# Automated tests

The assignment requires at least eight automated tests, including five or more cost-engine cases and at least two cases for validating LLM intake output. Four initial unit tests are in place. Cost-engine and intake tests will be added with those features.

## `tests/format-currency.test.ts`

Tests `formatUsd` from `src/lib/format-currency.ts` for whole-dollar formatting, cents, zero, and rejection of non-finite values.

Run this file with `npm test`. The test command has not yet been executed because project dependencies could not be installed in the current environment.

## Planned tests

| Test area | Cases to cover | Status |
| --- | --- | --- |
| Cost engine | Base input/output token arithmetic | Planned |
| Cost engine | Monthly request scaling | Planned |
| Cost engine | Cheapest model that meets the selected quality tier | Planned |
| Cost engine | Cache savings only on repeated-prefix traffic | Planned |
| Cost engine | Batch savings only on eligible traffic, with no double counting | Planned |
| Intake validation | Accept a valid structured draft | Planned |
| Intake validation | Reject malformed or out-of-range model output | Planned |
| Workload validation | Reject missing fields and invalid percentages | Planned |
