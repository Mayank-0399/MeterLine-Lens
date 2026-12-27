# Pricing sources

Checked 2026-12-23. All amounts are USD per million text tokens on the standard paid API tier. The catalogue is in `src/lib/model-catalogue.ts`. Prices are not quotes. Refresh the sources before submission and when providers change rates.

| Provider and model | Input | Output | Cache read | Cache write | Batch reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| OpenAI GPT-6.3 Astra | 8 | 40 | 0.40 | 10 | 50% |
| OpenAI GPT-6.2 Sol | 2 | 10 | 0.10 | 2.50 | 50% |
| OpenAI GPT-6.1 Terra | 1 | 5 | 0.05 | 1.25 | 50% |
| OpenAI GPT-6 Luna | 0.10 | 0.50 | 0.01 | 0.125 | 50% |
| Anthropic Claude Opus 5.6 | 4 | 20 | 0.20 | 5 | 50% |
| Anthropic Claude Sonnet 5.6 | 2 | 10 | 0.10 | 2.50 | 50% |
| Anthropic Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 | 0.125 | 50% |
| Google Gemini 4 Carbon | 4 | 20 | See below | See below | 50% |
| Google Gemini 4 Neon | 3 | 15 | See below | See below | 50% |
| Google Gemini 3.1 Flash-Lite | 0.25 | 1.50 | See below | See below | 50% |
| Mistral Large 4 | 0.70 | 2.10 | 0.07 | Standard input | 50% |
| Mistral Small 4 | 0.15 | 0.60 | Unavailable in table | Unavailable | 50% |
| Mistral 5 Nano | 0.105 | 0.30 | 0.0125 | Standard input | 50% |
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 | Cache miss at input rate | Not used |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 | Cache miss at input rate | Not used |
| Together Kimi K3.1 Pro | 2 | 10 | 0.20 | Standard input assumption | Not used |
| Together GLM 5.3 | 1.26 | 3.96 | 0.234 | Standard input assumption | Not used |
| Together Qwen 3.5 9B | 0.17 | 0.25 | Not used | Not used | Not used |

## Sources and conditions

- [OpenAI pricing](https://developers.openai.com/api/docs/pricing) provides standard, batch and cache rates. Cache writes use the 30 minute rate. The table uses short context rates. Long context can cost more above 272,000 input tokens. Batch rates apply to eligible Batch API requests.
- [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) provides input, output, five minute cache write and read rates. Haiku prices here apply to prompts up to 100,000 tokens. [Message Batches](https://platform.claude.com/docs/en/build-with-claude/batch-processing) can stack with caching on a best effort basis.
- [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) lists paid text rates and a 50% Batch API reduction. Gemini cache reads and storage are billed separately for explicit caching. The engine does not estimate Gemini cache savings because it does not yet model storage duration. Free tiers, audio, tools and long context surcharges are excluded.
- [Mistral pricing](https://docs.mistral.ai/inference/pricing) lists standard and cached input rates. [Batch processing](https://docs.mistral.ai/inference/batch-processing) describes the 50% reduction. [Prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) requires matching prefixes. The estimate treats a first cache miss as standard input and does not stack discounts without confirmation.
- [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) lists two current direct API models. The table uses peak rates. Off peak rates are half the listed values, with holidays and UTC windows defined by the provider. No batch discount is assumed. A third current direct model was not listed, so none was invented.
- [Together serverless models](https://docs.together.ai/docs/serverless/models) lists global serverless rates and cached input prices. US only endpoints can have different prices. No batch discount is assumed. Cache misses use standard input in the estimate.

Cache estimates use the user-supplied hit rate for eligible prefix tokens. Misses use the cache write price where provided, or standard input otherwise. The default 80% is an illustrative assumption. Real hit rates depend on prefix length, timing and provider behavior. Where caching and batch discounts are not confirmed to stack, the estimate treats the batch share separately. The optional flat 20% committed capacity reduction is an assignment assumption, subject to actual contract terms. Model switching and commitment are excluded until selected. The engine does not yet price context tiers, storage, taxes, tools or regional surcharges.
