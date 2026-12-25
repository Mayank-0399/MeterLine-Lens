# Day-by-day delivery checklist

This plan maps every requirement in the assignment brief to a work day. The working assumption is six build days, December 21–26, 2026, followed by submission on December 27. The brief defines the deadline as release date plus six days at 11:59 PM IST, so the date shown in the submission form is authoritative. Mark a box only after the work is actually done and keep commits on the day the work happened.

## Day 1 — Monday, December 21: understand and set up

### Assignment and plan
- [x] Read the full eight-page assignment, including the evaluation rubric, file list, timeline, and git-history rules.
- [x] Create a complete requirements checklist in `CHECKLIST.md`.
- [x] Break the six-day window into a day-by-day plan.
- [x] Create `DAY_BY_DAY.md` to track status and carry-forward work.
- [ ] Confirm the exact form deadline and timezone from the submission instructions.

### Repository and application foundation
- [x] Initialize a Git repository on `main`.
- [x] Make meaningful conventional commits on the setup day.
- [x] Create the Next.js App Router and TypeScript project structure.
- [x] Add a responsive starting page and global styles.
- [x] Add `.gitignore`, `.env.example`, TypeScript configuration, and CI workflow scaffold.
- [x] Declare Next.js, React, TypeScript, Zod, and Tailwind dependencies and configure Tailwind's PostCSS plugin.
- [ ] Install dependencies and generate a lockfile. The npm registry request stalled in this environment.
- [ ] Run the initial app, lint, type check, and build. Installation was blocked by the environment approval usage limit, so these checks have not run.

### Product decisions and evidence setup
- [x] Write the initial product flow and proposed architecture in `ARCHITECTURE.md`.
- [x] Decide that AI will assist only with intake and that cost calculations will be deterministic.
- [x] Create the required documentation files and distinguish drafts from completed evidence.
- [ ] Confirm service accounts and deployment access for database, email, LLM intake, GitHub, and hosting.
- [ ] Arrange three real customer interviews. Do not invent participants or quotes.

### Day 1 closeout
- [ ] Replace the untracked hours note in `BUILD_LOG.md` with actual hours.
- [ ] Add today's final shipped, learned, stuck, and tomorrow notes in the exact assignment format.
- [ ] Commit the completed day-one changes with a meaningful conventional commit.

## Day 2 — Tuesday, December 22: pricing research and cost engine

### Model and pricing evidence
- [x] Verify current models from OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and a hosted open-weight provider.
- [ ] Select flagship, mid-tier, and smallest practical models for every provider, giving at least 18 model entries. Eighteen entries are available across six providers. DeepSeek lists only two direct models.
- [x] For every selected model, verify official input and output prices per million tokens and record the official URL and check date in `PRICING_SOURCES.md`.
- [x] Record prompt-cache write/read prices and eligibility rules wherever used, with unsupported estimates documented.
- [x] Record batch prices, discount rules, and eligibility wherever used.
- [x] Research provider documentation for initial quality placements in `MODEL_TIERS.md`.
- [x] Explain judgment calls and avoid claiming that public benchmarks guarantee a user's result.

### Cost engine and tests
- [x] Define typed workload, model, price, quality-tier, and result data structures.
- [x] Implement base monthly input and output token cost per workload line.
- [x] Implement candidate ranking by task and user's quality requirement.
- [x] Implement prompt caching using repeated-prefix share and provider-specific cache prices.
- [x] Implement batch savings only for traffic allowed to wait up to 24 hours and supported by the provider.
- [x] Implement routing savings with an explicit easy-request split and rationale.
- [x] Apply the assignment's flat 20% committed-capacity discount.
- [x] Document lever order and prevent overlapping savings from being counted twice.
- [x] Add at least five cost-engine tests, including lever eligibility and no-double-counting cases.
- [x] Add `PRICING_SOURCES.md` entries for every value actually used by the engine.

### Research conversations and daily record
- [ ] Conduct or schedule real conversations with API-paying developers, founders, or engineering leads.
- [ ] Record actual hours and the day's shipped, learned, stuck, and tomorrow notes in `BUILD_LOG.md`.
- [ ] Make a meaningful conventional commit today.

## Day 3 — Wednesday, December 23: workload input and AI intake

### Manual workload editor
- [x] Support multiple workload lines.
- [x] Capture current provider and model for each line.
- [x] Capture monthly requests, average input tokens, and average output tokens per request.
- [x] Capture task type: chat, classification/extraction, summarization, code generation, RAG/Q&A, or agentic/multi-step.
- [x] Capture quality need: must stay frontier, good enough, or cheapest that works.
- [x] Capture repeated-prefix percentage and batch-eligible percentage.
- [x] Validate required fields, number ranges, and percentages with clear accessible errors.
- [x] Persist valid form state across reloads.

### Plain-English intake
- [x] Implement a server-side LLM endpoint with bounded input, timeout, output size, and rate limits.
- [x] Put the full prompt and output contract in `PROMPTS.md`.
- [x] Validate structured model output against a runtime schema in code.
- [x] Mark inferred values and show them for user review and editing before calculation.
- [x] Preserve the user's original description when intake fails.
- [x] Provide a clear manual fallback on provider error, timeout, invalid JSON, schema failure, or disabled AI.
- [x] Add automated tests for valid and invalid AI output.
- [ ] Record real prompt failure examples and fixes in `PROMPTS.md`.

### Research and daily record
- [ ] Continue real customer conversations and capture unedited direct quotes accurately.
- [ ] Update actual hours and daily notes in `BUILD_LOG.md`.
- [ ] Make a meaningful conventional commit today.

## Day 4 — Thursday, December 24: results, reports, and sharing

### Results experience
- [x] Show current monthly cost, optimized monthly cost, and annual savings clearly.
- [x] Show every workload line's current model and cost, recommendation, savings, and a one-sentence reason.
- [x] Show the top three eligible model options per line with price, quality tier, and trade-off.
- [x] Show a chart breaking down downgrade, caching, batch, routing, and commitment effects.
- [x] Show assumptions and pricing check date so users can understand and challenge the estimate.
- [x] For savings above $1,000/month, explain Meterline's offer prominently and provide an optional call path.
- [x] For savings below $50/month or already efficient workloads, say so honestly and offer a price-drop signup.
- [x] Add responsive layouts, keyboard focus styles, labels and chart text. A deployed accessibility audit remains pending.

Implementation is ready. Live Redis persistence and accessibility still need deployment checks.

### Saved reports and social previews
- [x] Implement Redis persistence for reports and private interest requests. Live storage verification requires credentials.
- [x] Generate an unguessable public report URL.
- [x] Ensure public report data excludes email and company name while showing models, volumes, and savings.
- [x] Generate a dynamic Open Graph image showing the savings figure.
- [ ] Add Twitter/X card metadata and verify the public preview. Metadata is implemented. Live preview verification remains pending.
- [ ] Finish all three real customer conversations and complete `CUSTOMER_CONVERSATIONS.md` with 150–300 words per interview, role, company stage, approximate spend, at least three direct quotes, surprise, and product change.

### Daily record
- [ ] Update actual hours and daily notes in `BUILD_LOG.md`.
- [ ] Make a meaningful conventional commit today.

## Day 5 — Friday, December 25: leads, protections, deployment

### Lead capture and delivery
- [ ] Ask for email only after the user has seen the result.
- [ ] Include optional company name, role, and monthly LLM spend band.
- [ ] Save lead data in the selected real backend.
- [ ] Send a transactional email with the saved report link.
- [ ] Handle email provider failure clearly without losing the report.

### Abuse prevention and budget safety
- [ ] Rate-limit lead capture by IP.
- [ ] Rate-limit the LLM endpoint by IP.
- [ ] Enforce maximum input length on the server.
- [ ] Enforce a hard daily LLM spend cap of no more than $5 per key with shared durable accounting.
- [ ] Define behavior when a rate limit or daily cap is reached.
- [ ] Use trusted platform IP headers safely and avoid trusting spoofable client headers.
- [ ] Document abuse controls and failure behavior in `ARCHITECTURE.md`.
- [ ] Keep credentials server-only and out of Git, logs, and client bundles.

### Deployment and business documents
- [ ] Deploy to Vercel, Netlify, Cloudflare Pages, Render, Fly.io, or another suitable platform.
- [ ] Configure production database, LLM, email, and application URL variables.
- [ ] Verify the live app and report URL from an external browser.
- [ ] Finish `GTM.md` at 300–700 words with target user, trigger/search, specific channels, concrete first-100 plan, Meterline-only channel, and week-one targets.
- [ ] Finish `UNIT_ECONOMICS.md` at 300–700 words with explicit assumptions, CAC by channel, funnel math, profitability, and $1M ARR in 18 months math.
- [ ] Confirm `LANDING_COPY.md` has a headline at most 10 words, subheadline at most 25 words, CTA, honest social proof, and five FAQs.
- [ ] Confirm `METRICS.md` is 200–500 words and includes North Star, three inputs, first instrumentation, and a numeric pivot threshold.

### Daily record
- [ ] Update actual hours and daily notes in `BUILD_LOG.md`.
- [ ] Make a meaningful conventional commit today.

## Day 6 — Saturday, December 26: quality, documentation, and release candidate

### Engineering quality
- [ ] Reach at least eight automated tests: five or more engine tests and two or more AI validation tests.
- [ ] Document every implemented test and run instructions in `TESTS.md`.
- [ ] Ensure `.github/workflows/ci.yml` runs lint, type check, and tests on every push to `main`.
- [ ] Run and fix lint, type checks, tests, and production build.
- [ ] Confirm the latest GitHub Actions checks are green.
- [ ] Check mobile Lighthouse on the deployed URL: Performance at least 85, Accessibility at least 90, Best Practices at least 90.
- [ ] Exercise manual intake, AI intake and fallback, all cost levers, email, saved report, privacy stripping, limits, and share preview in production.

### Required evidence and writing
- [ ] Complete `README.md` with a 2–3 sentence description, install/run/deploy/environment instructions, five decisions with reasons, deployed URL, three or more real screenshots, and demo video link.
- [ ] Complete `ARCHITECTURE.md` with system diagram, end-to-end data flow, chosen stack rationale, cost and latency bounds, and plan for 10,000 reports/day.
- [ ] Ensure `BUILD_LOG.md` has one honest, dated entry for each of all six build days using the exact brief format.
- [ ] Complete `RETRO.md` with five answers of 150–400 words each, based on actual work. Cover hardest bug, reversed decision, broken intake example and fix, AI coding tools and a caught mistake, and five justified self-ratings.
- [ ] Verify every model price and tier has a public source and check date.
- [ ] Ensure no secrets are committed.
- [ ] Record a demo video and add three or more screenshots from the real working app.
- [ ] Review every item in `CHECKLIST.md` and this file; identify and fix any missed requirement.

### Daily record and release candidate
- [ ] Update actual hours and daily notes in `BUILD_LOG.md`.
- [ ] Make a meaningful conventional commit today, giving commits on at least five distinct calendar days.
- [ ] Prepare the final public repository and deployed URL for submission.

## Submission day — Sunday, December 27

- [ ] Confirm the exact deadline and submit before 11:59 PM IST or the earlier deadline shown by the form.
- [ ] Confirm the GitHub repository is public and contains all required files.
- [ ] Confirm the live URL loads and all final CI checks pass.
- [ ] Submit one Google Form response containing both the public repository URL and live deployed URL.
- [ ] Save a copy of the submitted links and confirmation.

## Bonus work, only after every required item above is complete

- [ ] Live side-by-side prompt answer spot-check with strict usage limits.
- [ ] Usage CSV import from OpenAI or Anthropic.
- [ ] Price-change alerts that rerun saved reports and email affected users.
- [ ] Embeddable script widget.
- [ ] Launch post or X thread.
