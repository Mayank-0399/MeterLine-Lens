# Tests

Run these commands from the project folder after npm ci.

~~~powershell
npm run lint
npm run typecheck
npm test
npm run build
~~~

The automated suite uses Node's test runner and tsx. It uses fixtures and mocks for external services. A passing test does not prove that a live provider or email account is configured.

## What is covered

| File | Coverage |
| --- | --- |
| tests/cost-engine.test.ts | Token costs, model eligibility, cache hits and misses, batch rules, routing, commitment, reconciliation and invalid inputs |
| tests/format-currency.test.ts | Whole dollars, cents, zero and non-finite values |
| tests/intake-schema.test.ts | Valid drafts, invalid percentages and unexpected fields |
| tests/workload-schema.test.ts | Empty workspaces, multiple workloads, invalid IDs and models, request limits and mocked intake |
| tests/report-email.test.ts | Consent, cross-site writes, missing trusted IP and email failure with a saved link |

## Manual checks

- Add two workloads, switch between them, then delete one and try Undo.
- Change the token counts and requests. Check that the cost chart and savings update.
- Try search and CSV export in Workload recommendations.
- Switch themes and check the layout on a narrow screen.
- Turn on reduced motion and check the carousel controls with a keyboard.
- With services configured, save a report and verify the public link has numbered workload names.
- Request an email with consent and check the delivery or fallback link.

## Release evidence

The production build and browser page load were checked on 27 December 2026. The live service flows still need credentials and a separate end-to-end check. Record actual mobile Lighthouse scores after running the audit.
