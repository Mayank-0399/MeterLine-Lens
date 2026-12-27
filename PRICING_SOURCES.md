# Pricing sources

The catalogue lives in src/lib/model-catalogue.ts. Prices below are USD per 1 million text tokens. They are estimates for the listed API tier, not a quote for a contract. The catalogue date in the app is 23 December 2026. I reviewed the linked provider pages again on 27 December 2026.

## Catalogue rates

| Provider and model | Input | Output | Cache read | Cache write | Batch reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| OpenAI GPT-6.3 Astra | 8 | 40 | 0.40 | 10 | 50% |
| OpenAI GPT-6.2 Sol | 2 | 10 | 0.10 | 2.50 | 50% |
| OpenAI GPT-6.1 Terra | 1 | 5 | 0.05 | 1.25 | 50% |
| OpenAI GPT-6 Luna | 0.10 | 0.50 | 0.01 | 0.125 | 50% |
| Anthropic Claude Opus 5.6 | 4 | 20 | 0.20 | 5 | 50% |
| Anthropic Claude Sonnet 5.6 | 2 | 10 | 0.10 | 2.50 | 50% |
| Anthropic Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 | 0.125 | 50% |
| Google Gemini 4 Carbon | 4 | 20 | — | — | 50% |
| Google Gemini 4 Neon | 3 | 15 | — | — | 50% |
| Google Gemini 3.1 Flash-Lite | 0.25 | 1.50 | — | — | 50% |
| Mistral Large 4 | 0.70 | 2.10 | 0.07 | Input rate | 50% |
| Mistral Small 4 | 0.15 | 0.60 | — | — | 50% |
| Mistral 5 Nano | 0.105 | 0.30 | 0.0125 | Input rate | 50% |
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 | Input rate | — |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 | Input rate | — |
| Together Kimi K3.1 Pro | 2 | 10 | 0.20 | Input rate | — |
| Together GLM 5.3 | 1.26 | 3.96 | 0.234 | Input rate | — |
| Together Qwen 3.5 9B | 0.17 | 0.25 | — | — | — |

A dash means the engine does not use that discount or rate. It does not mean the provider offers no such feature. Input rate in the write column is a modeling assumption for a cache miss. Google cache storage and reads are left out of the estimate.

## Where the numbers come from

- [OpenAI pricing](https://developers.openai.com/api/docs/pricing) — Standard short-context text rates and 30-minute cache writes. Long-context rates can differ above 272,000 input tokens for models with long pricing. Batch applies only to eligible requests.
- [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) — Standard text rates and five-minute cache writes. Haiku 5.5 has higher rates above 100,000 prompt tokens. [Message Batches](https://platform.claude.com/docs/en/build-with-claude/batch-processing) has separate eligibility rules.
- [Google pricing](https://ai.google.dev/gemini-api/docs/pricing) — Paid text rates and Batch API prices. Cache storage and context caching have their own rules. The engine leaves those costs out.
- [Mistral pricing](https://docs.mistral.ai/inference/pricing) — Standard input, cached input and output rates. See [batch processing](https://docs.mistral.ai/inference/batch-processing) and [prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) for the rules.
- [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) — The table uses peak rates. Off-peak rates are lower. The provider lists the UTC windows and holiday exceptions. No batch discount is assumed here.
- [Together model pricing](https://docs.together.ai/docs/serverless/models) — Global serverless rates. US-only endpoints can cost more. No batch discount is assumed here.

## How the estimate works

1. Multiply monthly requests by input and output tokens per request. Apply the model rates and divide by one million.
2. If model switching is selected, use the suggested model for the scenario. The current cost stays as the reference.
3. For supported cache rates, split repeated input into hits and misses using the user’s assumed hit rate. The default 80% is an example. A miss can cost more than a normal input token.
4. Apply batch pricing only to the eligible share. The engine stacks cache and batch only where the catalogue allows it. Otherwise it compares the available options for that share.
5. Route the selected easy-request share when the smaller model costs less. Apply the optional 20% capacity reduction last. That reduction is a planning assumption and needs a real contract.

## Limits and updates

The engine does not price long-context tiers, cache storage, tools, audio, taxes, negotiated rates or regional surcharges. Output counts should include billed reasoning tokens where applicable. Check the provider invoice and test answer quality before changing traffic.

When rates change, update the catalogue and its check date together. Recheck cache TTLs, batch stacking and model availability. Run the cost-engine tests and compare a small hand calculation before publishing.
