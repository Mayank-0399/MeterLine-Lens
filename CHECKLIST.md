# Assignment checklist

Target submission is 27 December 2026 before 11:59 PM IST. Confirm the deadline on the submission form. Checked items reflect repository work or local verification. External evidence remains open until verified.

## Product

- [x] Named, branded, free no-login LLM cost calculator.
- [x] Catalogue covers OpenAI, Anthropic, Google, Mistral, DeepSeek and Together with official pricing sources. DeepSeek has two direct models, so its separate smallest tier is unavailable.
- [x] Multiple workloads with provider/model, monthly requests, input and output tokens, task, quality, repeated prefix, batch eligibility and easy-request share.
- [x] Browser persistence, bounds and accessible validation.
- [x] Server-side structured AI intake, schema validation, editable review and manual fallback.
- [x] Deterministic per-line costs and task-specific quality recommendations.
- [x] Cache read/write prices, eligible batch savings, explicit routing and 20% committed capacity assumption.
- [x] Ordered levers, no unsupported stacking, visible assumptions and limitations.
- [x] Monthly and annual results, per-line recommendations, top three eligible models where available and savings breakdown.
- [x] Optional Meterline call request for savings above $1,000 and price-update interest for limited savings.
- [x] Responsive custom interface with Graphite, Obsidian and Midnight themes, system SF Pro preference, motion and reduced-motion support.
- [x] Email after results, optional company, role and spend, private Redis storage, Resend delivery and saved-link fallback.
- [x] Per-IP limits for lead and intake routes, bounded input and output, atomic $5 daily per-key intake reservation, trusted Vercel IP handling and fail-closed protection.
- [x] Random public report links with private contact data excluded, dynamic Open Graph image and Twitter metadata.
- [ ] Verify live accessibility, social preview, storage and email delivery.

## Engineering and evidence

- [x] TypeScript, React, Next.js and custom Tailwind-enabled styling, with server-only environment configuration and gitignore.
- [x] CI workflow runs lint, type check, tests and build on pushes to main and pull requests.
- [x] 34 automated tests, including engine and AI validation, pass locally. See [TESTS.md](TESTS.md).
- [x] Local lint, type check and production build pass.
- [x] GitHub Actions succeeded for release commit `c79464e`. See [CI run](https://github.com/Mayank-0399/MeterLine-Lens/actions/runs/51966557517).
- [x] Deploy the public app and verify the page loads at [Meterline Lens](https://meterline-lens.vercel.app).
- [ ] Verify mobile Lighthouse performance at least 85, accessibility at least 90 and best practices at least 90.
- [x] Local Git history contains meaningful commits dated 21, 23, 24, 25 and 26 December.
- [x] GitHub API confirms the repository is public and the release commit was pushed.
- [x] README overview, setup, environment, deployment instructions, five decisions, three real screenshots and a captioned screenshot walkthrough.
- [x] Add the verified deployed URL to the README.
- [ ] Add a live screen recording if required by the evaluator.
- [x] Architecture diagram, data flow, stack rationale, limits and 10,000 reports/day scaling plan.
- [x] Dated build-log entries exist through deployment. Confirm untracked actual hours before submission.
- [ ] Five retrospective answers drafted. Candidate should review personal reflections and ratings, and add a real live intake failure if available.
- [x] Test instructions and coverage, pricing sources and dates, task tiers and judgment notes, full prompt and schema.
- [ ] Verify current availability, pricing and tier evidence again during final release review.

## Business documents

- [x] GTM plan with target user, trigger, named channels, first 100 users and week-one targets.
- [x] Unit economics with explicit assumptions, channel CAC, funnel, profitability and $1M ARR math.
- [ ] Three real 10–15 minute customer interviews with accurate quotes and 150–300 words each.
- [x] Landing copy with headline, subheadline, CTA, honest social proof and five FAQs.
- [x] Metrics plan with North Star, inputs, instrumentation and numeric pivot threshold.

## Submission

- [x] Three real local app screenshots and a captioned video walkthrough are in `docs/`.
- [x] Deploy and verify the public URL.
- [ ] Configure production credentials and verified email sender.
- [ ] Verify live AI fallback, report creation, email, rate limits, privacy and social previews.
- [ ] Confirm public repository, CI status, final source dates, git history and absence of secrets.
- [ ] Submit one form response with both public repository and deployed URLs before the deadline.
- [ ] Save the submission confirmation.

## Optional after all MVP requirements

- [ ] Live side-by-side answer spot-check with strict usage caps.
- [ ] OpenAI/Anthropic usage CSV import.
- [ ] Price-change alerts for saved reports.
- [ ] Embeddable script widget.
- [ ] Launch blog post or X thread.
