# Architecture

## System

```mermaid
flowchart TD
  A[Manual form or English description] --> B[Browser workspace]
  A --> C[Protected intake route]
  C --> D[OpenAI structured draft]
  D --> E[Schema validation and review]
  E --> B
  B --> F[Deterministic cost engine]
  F --> G[Results and assumptions]
  G --> H[Optional report route]
  H --> I[Upstash Redis snapshot]
  G --> J[Optional email request]
  J --> I
  J --> K[Private lead record]
  J --> L[Resend transactional email]
  I --> M[Public report and social image]
```

## Flow and stack

Next.js App Router provides the page and Node route handlers in one TypeScript application. React manages editable workloads and theme preferences. Tailwind’s PostCSS integration supplies the reset and utility support alongside custom responsive CSS. Three dark palettes use shared design variables. The font stack prefers the Apple system font and SF Pro where installed, then Segoe UI on Windows. No proprietary font files are bundled.

Valid workload fields and the selected theme are saved in browser storage. Manual calculations run locally using a versioned price catalogue and a deterministic engine. The optional intake route sends a bounded description to OpenAI, checks the returned structured draft, and asks the user to review it. Failed intake leaves manual entry available.

The workspace supports deleting any workload, including the last one. A confirmation appears before removal and the most recent deletion can be undone during the current session. An empty workspace is saved locally. Shared reports require at least one workload.

The engine suggests an eligible model and evaluates the current model unless the user opts into the suggested switch. It evaluates cache and batch options using the assumed cache hit rate, routes an explicit easy-request share and applies the optional 20% capacity discount last. Cache and batch are not stacked unless supported by the catalogue. Savings are reconciled against the original spend. Provider rules, cache eligibility, quality and capacity terms need verification before production changes.

Saving a report recalculates on the server. A 192-bit random identifier addresses a snapshot in Redis. Workload names are replaced with numbered labels. The public snapshot contains model choices, volumes and estimates. Contact data is stored separately for up to 90 days. Reports have no expiry and require durable storage and backups. Anyone with a report link can view it.

## Protection and latency

The intake endpoint accepts 10–4,000 characters and bounds the request stream. It caps output at 2,000 tokens and times out the provider after 20 seconds. An atomic Redis script allows five requests per IP per hour and reserves $0.50 per call against a $5 UTC daily budget per API key. Reservations are never refunded, including on failure. Use a dedicated key and revise the reservation if pricing changes. Budget and rate checks fail closed when storage is unavailable.

Report writes allow 20 requests per IP per hour and leads allow five. Email requests also have a 10-minute per-address throttle. Resend requests time out after eight seconds and use an idempotency key. A failed email leaves the saved report available for retry. The application accepts Vercel’s platform-provided forwarded IP in production and fails closed on other hosts until a trusted integration is added. Local development uses a shared rate key. Redis requests have bounded timeouts. Manual estimates require no network calls.

## Scaling to 10,000 reports per day

At roughly 0.12 reports per second on average, use stateless instances and measure peak traffic separately. Keep reports keyed by random ID and lead indexes separate. Monitor Redis size, latency, write limits and retention. At 10,000 reports per day, 30 days means 300,000 snapshots, so measure serialized size and budget storage and backups. Move email to a durable queue with retries and deduplication when delivery latency or volume warrants it. Add observability without logging prompts or contact details. Load-test bursts, verify provider spending limits and review privacy and deletion requirements before increasing traffic.
