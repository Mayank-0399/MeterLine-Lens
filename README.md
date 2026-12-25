# Meterline Lens

Meterline Lens helps engineering teams see where their language-model API spend comes from and whether a different model or pricing option could lower it. A user describes one or more workloads, reviews the assumptions, and gets a cost comparison they can inspect and share.

The repository contains the project plan and a working Next.js prototype. The current screen has an editable workload form, live cost comparison, a recommendation, and responsive custom styling. It uses an illustrative three-model catalogue for interface development; provider pricing and full catalog coverage still need verification before estimates can be treated as production data.

## Run locally

The project targets Node.js 22 and npm.

1. Install the dependencies with `npm install`.
2. Manual workloads need no environment variables. For AI intake, copy `.env.example` to `.env.local` and configure `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. AI stays unavailable if protection is not configured.
3. Start the development server with `npm run dev`.
4. Open `http://localhost:3000`.

Workload edits are saved in the current browser after validation. AI descriptions are sent to OpenAI when you select **Draft with AI**. Review the extracted fields before adding them. See [PROMPTS.md](PROMPTS.md) for limits and deployment requirements.

## Shared reports

Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local` to enable public reports and interest requests. Set `APP_URL` to the public origin in deployment so social cards use the correct address. On Vercel, the application uses the platform IP header for write limits. Other production hosts need a trusted IP integration before writes are enabled.

Select **Create public report** after entering valid workloads. Anyone with the resulting link can view the saved estimates. The server replaces workload names with numbered labels and excludes email and company information. Reports are stored without an expiry, so configure durable Redis storage and backups. Interest requests are private, indexed in Redis, and expire after 90 days. Email delivery and price alert automation remain future work.

The local development server is currently available at `http://localhost:3000` while this session remains active. Stop it with Ctrl+C in its terminal.

## Stack and decisions

- **Next.js and TypeScript** keep the interface and server endpoints in one typed application.
- **Postgres** is proposed for saved reports and leads so report links can work across devices.
- **A server-side LLM call** is reserved for turning a plain-English description into draft workload fields. The user reviews those fields before calculation.
- **Deterministic application code** will calculate costs and savings. The language model will not choose prices or do the arithmetic.
- **Tailwind CSS with custom React components** will keep the responsive interface consistent without relying on a prebuilt dashboard template. The visual direction is polished, with purposeful motion and clear graphics that make the savings breakdown easy to understand.

These are initial design choices. Provider setup and deployment still need to be completed and tested.

## Project notes

- [Assignment checklist](CHECKLIST.md)
- [Six-day plan](PLAN.md)
- [Architecture](ARCHITECTURE.md)
- [Pricing sources](PRICING_SOURCES.md)
- [Model tiers](MODEL_TIERS.md)
- [Tests](TESTS.md)

## Demo and screenshots

The prototype is running locally. Add at least three screenshots and a demo video link after the complete product flow and deployed environment are ready.

## Deployment

No deployed URL is available yet. The current proposal is to deploy the Next.js application to Vercel and use managed Postgres and transactional email services. Confirm the final providers and deployment settings in `ARCHITECTURE.md` before launch.
