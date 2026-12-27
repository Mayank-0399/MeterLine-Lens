# Architecture

## The main flow

~~~mermaid
flowchart TD
  A[Manual input] --> B[Browser workspace]
  C[AI description] --> D[Intake route]
  D --> E[OpenAI draft and schema check]
  E --> B
  B --> F[Cost engine]
  F --> G[Comparison and recommendations]
  G --> H[Report route]
  H --> I[Redis snapshot]
  I --> J[Public report]
  G --> K[Email request]
  K --> I
  K --> L[Private contact record]
  K --> M[Resend]
~~~

## What runs where

Next.js serves the pages and API routes. React owns the workspace state. Tailwind is loaded through PostCSS, with custom CSS for the charts, themes and carousels. The font stack uses the system font, including SF Pro on supported Apple devices.

The manual calculator runs in the browser. Valid workload edits and the theme are saved in local storage. The cost engine reads a versioned catalogue and produces a breakdown for each workload.

AI intake is optional. The server sends the description to OpenAI, checks the response and sends back a draft. The user reviews it before adding it to the workspace. If it fails, the description stays available for manual entry.

## Cost and model choices

The engine starts with the current model's base cost. A suggested model is shown for review. It only becomes the scenario model when the user selects the switch. The engine then considers caching, batch pricing, routing and the optional capacity discount.

Cache misses can cost more than normal input. Batch discounts only apply to eligible traffic. Where stacking is not supported, the engine compares the options for that share. Routing applies to the selected share of easy requests when the smaller model costs less.

The result shows current and scenario costs, monthly and annual changes, and a per-workload breakdown. Model tiers are initial judgments. A team should test answer quality before switching real traffic.

## Reports and privacy

The report route validates inputs and calculates again on the server. Redis stores the snapshot under a random 192-bit ID. Public snapshots use numbered workload names. A person with the link can read the report.

Contact information is stored separately for up to 90 days. Reports have no expiry in the current implementation. Plan for backups, retention and deletion before a wider rollout. Email failure can still return the saved report link.

## Limits and failure handling

Intake accepts 10 to 4,000 characters, bounds the request stream and limits output to 2,000 tokens. The provider timeout is 20 seconds. Redis reserves $0.50 per call against a $5 UTC daily budget per API key. Failed calls still use the reservation.

The intake limit is five requests per IP per hour. Report and lead writes have separate limits of 20 and five per IP per hour. Email requests also have a 10-minute per-address throttle. Production checks use Vercel's trusted forwarded IP. Missing protection or storage blocks writes safely.

## Growing to 10,000 reports a day

That is about 0.12 reports per second on average. Real traffic may arrive in bursts. Measure peak load, Redis latency and snapshot size before scaling.

At that rate, 30 days adds 300,000 snapshots. Estimate storage from real payload sizes and test backup recovery. Keep contact indexes separate. If email volume grows, use a durable queue with retries and deduplication. Monitor errors without logging prompts or contact details. Review retention rules and provider spending limits before increasing traffic.
