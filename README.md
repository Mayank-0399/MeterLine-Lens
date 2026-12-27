# Meterline Lens

Meterline Lens helps you compare the cost of LLM API workloads. Enter your request volume and token counts, then try caching, batching, routing or a model change. The calculator shows the assumptions and the estimated savings for each workload.

**Live app** — [Open Meterline Lens](https://meterline-lens.vercel.app)

**Source** — [GitHub repository](https://github.com/Mayank-0399/MeterLine-Lens)

## Run it locally

Install Node.js 22.13 or newer and npm. From the project folder, run

~~~powershell
npm ci
npm run dev
~~~

Open http://localhost:3000. The manual calculator works without any keys. You can add or delete workloads, switch dark themes and browse recommendations. Valid edits are saved in your browser.

## Optional services

Copy .env.example to .env.local if you want to use the server features. Keep that file out of Git.

| Variable | What it does |
| --- | --- |
| OPENAI_API_KEY | Creates an editable AI intake draft |
| UPSTASH_REDIS_REST_URL | Redis REST endpoint for storage and limits |
| UPSTASH_REDIS_REST_TOKEN | Server-side Redis token |
| RESEND_API_KEY | Sends report emails |
| EMAIL_FROM | Verified sender address for Resend |
| APP_URL | Canonical origin, such as http://localhost:3000 |

AI intake needs OpenAI and Redis. Public reports and lead requests need Redis. Report email also needs Resend and a verified sender. The app keeps manual entry available when a service is down. Production write limits currently rely on Vercel's trusted IP header.

## Check the project

~~~powershell
npm run lint
npm run typecheck
npm test
npm run build
~~~

Tests use local fixtures and mocks. Live provider, storage and email checks need configured services.

## Deployment

The Next.js app is deployed on Vercel. The production project is meterline-lens. Set APP_URL to the public HTTPS origin and add the optional service credentials in Vercel's production environment. Redeploy after changing environment variables.

The deployment of main at 3b58ba0 reached Ready on 27 December 2026. The home page loaded in a browser. Live AI intake, saved reports and email still need their credentials and an end-to-end check.

## Design choices

1. The cost engine uses the same inputs for the same result. AI only drafts the inputs.
2. Model switches and capacity discounts are opt-in so the comparison stays clear.
3. Public reports replace workload names with numbered labels. Contact records are separate.
4. Prices live in one catalogue with source notes and known limits.
5. Dark themes share design variables. Motion respects reduced-motion settings.

## Screenshots

These are captures from the local app before the latest UI update.

[Watch the captioned walkthrough](docs/meterline-walkthrough.avi)

![Graphite workspace](docs/screenshots/01-workspace.png)

![Obsidian theme](docs/screenshots/02-obsidian.png)

![Savings breakdown](docs/screenshots/03-savings-breakdown.png)

## Project notes

- [Architecture](ARCHITECTURE.md), [developer log](DEVLOG.md), [build log](BUILD_LOG.md) and [retrospective](RETRO.md)
- [Pricing sources](PRICING_SOURCES.md), [model tiers](MODEL_TIERS.md) and [intake prompts](PROMPTS.md)
- [Tests](TESTS.md), [checklist](CHECKLIST.md) and [day-by-day plan](DAY_BY_DAY.md)
- [GTM](GTM.md), [unit economics](UNIT_ECONOMICS.md), [customer conversations](CUSTOMER_CONVERSATIONS.md), [landing copy](LANDING_COPY.md) and [metrics](METRICS.md)

The skills in .agents/skills are optional development aids. They are not needed to run the app.
