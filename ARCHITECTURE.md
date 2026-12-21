# Architecture

## Stack decision
Next.js App Router with TypeScript gives one deployable application for the public report, server-side model intake, lead capture, and Open Graph image route. Postgres is the intended durable store. The first deployment target is Vercel, with Neon Postgres and Resend for transactional report links. These are setup choices and still need a live configuration and deployment.

## Data flow
```mermaid
flowchart TD
  A[Plain-English description] --> B[Rate-limited server intake]
  B --> C[LLM structured extraction]
  C --> D[Schema validation]
  D -->|valid| E[User reviews inferred workload]
  D -->|failed or invalid| F[Manual workload editor]
  E --> G[Deterministic cost engine]
  F --> G
  G --> H[Results and lever breakdown]
  H --> I[Public report ID]
  H --> J[Email and optional company details]
  J --> K[Postgres lead storage]
  J --> L[Transactional report email]
  I --> M[Public report and OG image]
```

## Boundaries
Only intake calls an LLM. The server validates structured output, applies input length and per-IP limits, and enforces a shared daily provider-spend budget no higher than $5. Client input is untrusted. Pricing and recommendation code remains deterministic. Public reports exclude email and company fields.

## Cost and latency
Extraction is limited to short descriptions, strict token budgets and request timeouts. Cache validated price data in the deployed app and show its check date. The public report path makes no LLM call. The $5 daily cap uses durable atomic accounting to avoid concurrent overspend.

## Scaling to 10,000 reports per day
Keep route handlers stateless, use pooled/serverless Postgres connections, and index report IDs and creation times. Add a queue for email delivery, cache provider price data, and monitor database, email and model quotas. Benchmark before selecting database sizing or connection-pool limits.
