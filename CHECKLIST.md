# Assignment checklist

Deadline supplied by candidate is 27 December 2026. Brief says release + 6 days at 11:59 PM IST, with no late review. Target completion 26 December and verify submission on 27 December. Check the actual form deadline before submitting.

## Product and experience
- [x] Name and brand a free, useful, no-login web app for Meterline's LLM cost optimization audience.
- [ ] Support current models from OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and a hosted open-weight provider such as Groq. Include flagship, mid-tier and smallest model for each provider. Verify availability and official prices during submission week.
- [x] Support multiple workload lines. Capture provider/model, requests/month, average input and output tokens/request, task (chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step), quality requirement (frontier, good enough, cheapest that works), repeated prefix share and batch-eligible share (up to 24 hours).
- [x] Persist form state across reloads. Validate bounds and show accessible errors.
- [x] Plain-English intake via server-side LLM with structured JSON and code-side schema validation. Show inferred fields for review and editing before calculating. Handle timeout, failure, invalid output and disabled AI with a clear manual fallback.
- [x] Deterministic per-line cost engine using official input/output prices per million tokens. Recommend cheapest eligible model based on sourced task quality tiers.
- [x] Calculate prompt caching using real provider cache prices and eligibility assumptions, batch savings on eligible traffic, routing easy requests to a small model with an explicit split and rationale, and an additional flat 20% committed-capacity discount.
- [x] Apply levers in a documented order with no double counting. Show assumptions, caveats and unsupported discounts.
- [x] Results show current and optimized monthly spend and annual savings, per-line current and recommended model/cost/change/reason, top three model options with price/tier/trade-off, and a chart of downgrade/cache/batch/routing contributions (also account for commitment).
- [x] For >$1,000 monthly savings prominently explain Meterline's offer and provide a call path. For <$50 or efficient workloads honestly explain limited savings and offer price-drop signup.
- [x] Make results visually polished, responsive, accessible and easy to share. Live accessibility verification remains pending.
- [ ] Capture email after results, with optional company, role and monthly LLM spend. Store in real backend. Send transactional email with report link. Handle delivery failures.
- [ ] Rate-limit both lead and LLM endpoints per IP, enforce max input length and a hard daily LLM spend ceiling <= $5 per key. Document limits and cap behavior. Protect against spoofed IPs and concurrent requests.
- [ ] Give each report an unguessable public URL. Strip email and company from public data; show models, volumes and savings. Generate dynamic OG image with savings and Twitter/X card metadata. Implementation is ready; live preview verification remains pending.

## Engineering and delivery
- [ ] Use TypeScript and a custom UI, no website builders or prebuilt dashboard templates. Keep secrets server-side, outside git and client bundles.
- [ ] Deploy working public URL, verify mobile Lighthouse performance >=85, accessibility >=90 and best practices >=90.
- [x] Add at least 8 automated tests, at least 5 for engine including no double counting and at least 2 for LLM validation. Document every test and run commands. (27 tests passed in the previous verification run.)
- [ ] Configure .github/workflows/ci.yml for lint, type-check and tests on every push to main. Local lint, type-check, tests, and production build pass; remote GitHub Actions still needs verification.
- [ ] Public GitHub repository with all required files and meaningful conventional commits on >=5 distinct calendar days within the six-day window.
- [ ] README.md with 2–3 sentence overview, 3+ screenshots, demo video link, install/run/deploy/env instructions, five decisions with rationale and deployed URL.
- [ ] ARCHITECTURE.md with diagram, intake-to-report flow, stack rationale, cost/latency bounds and scaling to 10,000 reports/day.
- [ ] BUILD_LOG.md with six dated entries using exact required format, actual hours, shipped, learned, stuck and tomorrow. Record assumptions.
- [ ] RETRO.md with five answers of 150–400 words each, including real bugs, reversed decision, failed intake example and fix, AI tool disclosure and mistake caught, and five justified self-ratings.
- [ ] TESTS.md with file name, coverage and run instructions for every automated test.
- [ ] PRICING_SOURCES.md with every price, cache read/write and batch pricing where applicable, official URL and date checked.
- [ ] MODEL_TIERS.md with task-specific tiers, public benchmark/provider documentation for each placement and judgment notes.
- [ ] PROMPTS.md with full prompts, output schema, rationale and actual failed attempts.

## Entrepreneurial deliverables
- [ ] GTM.md (300–700 words) with exact target user, trigger/search, specific communities/newsletters/Discord/X lists, concrete zero-budget first 100 users in 30 days, Meterline-only channel and week-one targets.
- [ ] UNIT_ECONOMICS.md (300–700 words) with contract and margin assumptions, CAC per GTM channel, report-to-call-to-customer conversion and profitability, and math to $1M ARR in 18 months.
- [ ] CUSTOMER_CONVERSATIONS.md with three real 10–15 minute interviews of API-paying developers, founders or engineering leads, 150–300 words each. Record name/initials, role, company, approximate monthly spend, 3+ direct quotes, surprise and product change. Candidate must conduct these; do not fabricate.
- [ ] LANDING_COPY.md with headline <=10 words, subheadline <=25 words, CTA, clearly labelled mocked social proof if used, five FAQs including data storage and accuracy.
- [ ] METRICS.md (200–500 words) with North Star and why, three inputs, first instrumentation and a numeric pivot threshold.

## Submission
- [ ] Record demo video and add accessible link plus 3+ real screenshots.
- [ ] Check public URL, share preview, email delivery, storage, rate limits and AI fallback in deployed environment.
- [ ] Review all required filenames, word counts, tests, sources, logs and git dates. Ensure no secrets.
- [ ] Submit one Google Form response with public GitHub repo URL and live deployed URL before deadline.

## Optional, only after all MVP work
- [ ] Live side-by-side answer spot-check with tight usage caps.
- [ ] OpenAI/Anthropic usage CSV import.
- [ ] Price-change alerts for saved reports.
- [ ] Embeddable script widget.
- [ ] Launch blog post or X thread.
