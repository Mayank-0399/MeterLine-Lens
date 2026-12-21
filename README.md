# Meterline Lens

Meterline Lens helps engineering teams see where their language-model API spend comes from and whether a different model or pricing option could lower it. A user describes one or more workloads, reviews the assumptions, and gets a cost comparison they can inspect and share.

The repository currently contains the project plan, requirements checklist, architecture proposal, documentation drafts, and an initial Next.js page. The calculator and its backend flows are still to be implemented. This README will be updated with real screenshots, a demo, and the deployed URL after those are available.

## Run locally

The project targets Node.js 22 and npm. Dependency installation has not yet completed in this environment.

1. Install the dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and add service credentials when the backend integrations are ready.
3. Start the development server with `npm run dev`.
4. Open `http://localhost:3000`.

The current scaffold may not start until dependencies are installed and the scripts are verified.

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

Not available yet. Add at least three screenshots and a demo video link after the main flow is working.

## Deployment

No deployed URL is available yet. The current proposal is to deploy the Next.js application to Vercel and use managed Postgres and transactional email services. Confirm the final providers and deployment settings in `ARCHITECTURE.md` before launch.
