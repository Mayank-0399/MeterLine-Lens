# Architecture

## Product flow

Meterline Lens is planned as a small web application with a clear boundary between AI-assisted input and the calculator. The LLM helps users describe their workload. Once the user confirms the extracted fields, ordinary application code performs every price lookup and cost calculation.

```mermaid
flowchart TD
  A[Describe workload in plain English] --> B[Server intake endpoint]
  B --> C[LLM returns structured draft]
  C --> D[Validate draft against schema]
  D -->|Valid| E[User reviews and edits fields]
  D -->|Unavailable or invalid| F[Manual workload form]
  E --> G[Deterministic cost engine]
  F --> G
  G --> H[Results, assumptions and savings chart]
  H --> I[Optional report save]
  I --> J[Database stores report and private lead details]
  I --> K[Email report link]
  J --> L[Public report URL]
  L --> M[Social preview image]
```

## Proposed stack

The initial scaffold uses Next.js App Router, React, and TypeScript. The interface will use Tailwind CSS for consistent responsive styling, with custom components rather than a prebuilt dashboard template. The visual direction is a polished, editorial analytics product with purposeful motion and clear data graphics. Animation should guide attention and explain savings, while respecting reduced-motion preferences and keeping the page fast and accessible. This supports a custom browser interface alongside server route handlers for intake, report saving, and lead capture. Postgres is proposed for reports and lead records. A managed transactional email service is proposed for sending saved report links.

The deployment provider and service accounts have not been configured. The implementation should record the final choices and their rationale here once they are confirmed.

## Data and privacy

Workload details are needed to calculate a report. Email and company information are optional and should only be requested after a user has seen the result. Public report responses must omit email and company fields. Public IDs should be unguessable, and private lead data should not appear in URLs, social cards, logs, or analytics.

## AI and cost controls

The intake endpoint is the only planned LLM feature. It should enforce a maximum input length, per-IP rate limits, a timeout, bounded output tokens, and a shared daily spend limit of no more than $5 per provider key. The endpoint should validate all returned fields and fall back to the manual form when the provider is unavailable or output is invalid. The spend limit needs durable, atomic accounting so simultaneous requests cannot exceed the cap.

The cost engine should read a versioned pricing catalogue with official source links and check dates. It should calculate each pricing lever in a documented order and avoid applying a saving twice. Reports should show relevant assumptions and the price data date.

The current engine draft applies levers in this order: choose the lowest base-cost model meeting the task quality tier, estimate repeated-prefix cache cost, discount the batch-eligible share, route the configured easy-request share to a smallest-tier model, then apply the committed-capacity discount. Cache estimates assume the same prefix is reused on every request after its first write. Batch discounts do not stack with cache savings unless a provider source confirms they can. Batch and routing are applied to their eligible shares only. Savings can be negative when the quality requirement calls for a more expensive model or caching costs more than it saves. The implementation still needs source-backed catalogue data and a user-visible explanation of these assumptions.

## Latency and scaling

Manual calculations and public report views should not call an LLM. This keeps those paths predictable and inexpensive. For 10,000 saved reports per day, keep application instances stateless, index report IDs and creation dates, use a suitable pooled Postgres connection strategy, and move email sending to a queue if synchronous delivery becomes a bottleneck. Measure real traffic before choosing database size or connection limits.

## Current status

This is the intended design, not a description of a finished backend. Database persistence, rate limits, AI intake, email, public reports, and deployment remain to be implemented and verified.

The manual editor and AI intake route are now implemented. Valid workspace inputs are stored in browser local storage. The intake route uses OpenAI structured output, validates the draft, and reserves a conservative cost in an atomic Upstash Redis script before calling the provider. It fails closed if the rate or budget store is unavailable. See [PROMPTS.md](PROMPTS.md) for limits and host requirements. Live provider and Redis integration still require configured credentials and verification. Report storage and email remain pending.

## Report implementation

Reports and private interest requests now use the existing Upstash Redis REST connection. A report is a snapshot of the validated inputs and server calculated estimates. The server replaces workload names with numbered labels and generates a 192 bit random link identifier. Reports have no expiry. The public page and its Open Graph image read the snapshot. Twitter metadata uses the same image.

Report writes allow 20 requests per IP per hour. Interest requests allow five. Both use an atomic Redis counter and fail closed if storage or a trusted IP is unavailable. Private interest records expire after 90 days and have a sorted index for follow up. Configure durable storage and backups before deployment. Live storage, social previews and accessibility still need deployment checks. Transactional email and price alert delivery remain pending.
