# Meterline Lens

Meterline Lens is a free, no-login calculator for comparing LLM API workloads and estimating practical cost savings. Teams can review model choices, pricing assumptions and savings levers, then optionally save a public report or request an email link.

## Run locally

Use Node.js 22.13 or newer and npm.

```powershell
npm ci
npm run dev
```

Open http://localhost:3000. The manual calculator works without credentials. Select Graphite, Obsidian or Midnight in the header to change the dark theme. Valid workload edits and the theme persist in the current browser.

## Environment

Copy `.env.example` to `.env.local` for optional integrations. Never commit the local file.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Dedicated server-side key for optional AI intake |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint for reports, leads and limits |
| `UPSTASH_REDIS_REST_TOKEN` | Redis REST token |
| `RESEND_API_KEY` | Transactional email API key |
| `EMAIL_FROM` | Sender on a domain verified with Resend |
| `APP_URL` | Canonical app origin, such as http://localhost:3000 |

AI intake requires OpenAI and Redis. Saved reports require Redis. Report email requires Redis and Resend. If AI is unavailable, manual entry remains available. Production writes require a trusted platform IP header, currently supported on Vercel.

## Agent skills

The project includes the portable Taste Skill and Emil Kowalski’s skills under `.agents/skills/`. They are development aids and are not runtime dependencies. Restart your Codex session if newly installed skills do not appear.

The upstream repositories are [Taste Skill](https://github.com/Leonxlnx/taste-skill) and [Emil Kowalski’s skills](https://github.com/emilkowalski/skills). The portable Taste Skill omits the upstream repository’s large optional asset library. The skills were installed from the official sources through local copies after the Git clone stalled.

## Verification

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment

Import the repository into Vercel as a Next.js project. Set the environment variables above in the production environment and set `APP_URL` to the final HTTPS origin. Verify the sender domain in Resend and enable durable Redis storage and backups. Deploy, then verify intake, report creation, public previews, email delivery and rate limits. Run a mobile Lighthouse audit against the public URL.

Repository https://github.com/Mayank-0399/MeterLine-Lens

Deployment URL is pending configuration and verification.

## Design decisions

1. **Deterministic arithmetic** keeps estimates reproducible and testable.
2. **AI for intake only** lets users review inferred inputs before calculation.
3. **Versioned price sources** make each estimate easier to audit.
4. **Separate contact records** keep private information out of public reports.
5. **Shared dark design variables** keep responsive controls, charts and motion consistent across themes. Reduced-motion preferences are respected.

## Demo and screenshots

The screenshots below come from the running local app. The captioned walkthrough is a 12-second video rendered from these real screenshots. The email and public report integrations require the configured services described above.

[Watch or download the walkthrough](docs/meterline-walkthrough.avi)

![Graphite workload workspace](docs/screenshots/01-workspace.png)

![Obsidian dark theme](docs/screenshots/02-obsidian.png)

![Savings breakdown and assumptions](docs/screenshots/03-savings-breakdown.png)

## Project documents

- [Assignment checklist](CHECKLIST.md) and [day-by-day plan](DAY_BY_DAY.md)
- [Architecture](ARCHITECTURE.md), [pricing sources](PRICING_SOURCES.md) and [model tiers](MODEL_TIERS.md)
- [Intake prompts](PROMPTS.md) and [tests](TESTS.md)
- [Go-to-market](GTM.md), [unit economics](UNIT_ECONOMICS.md), [metrics](METRICS.md) and [landing copy](LANDING_COPY.md)
- [Customer conversations](CUSTOMER_CONVERSATIONS.md), [build log](BUILD_LOG.md) and [retrospective](RETRO.md)
