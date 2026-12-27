# Model tiers

The catalogue groups models into frontier, mid and smallest. These are working product judgments for text tasks. They are not benchmark scores or a promise of equal quality.

## How to read the tiers

| Tier | Meaning | Example candidates |
| --- | --- | --- |
| Frontier | Start here for harder reasoning or long multi-step work | GPT-6.3 Astra, Claude Opus 5.6, Gemini 4 Carbon, Mistral Large 4 |
| Mid | Compare cost and quality on normal production tasks | Claude Sonnet 5.6, Gemini 4 Neon, Mistral Small 4, DeepSeek V4.1 Flash |
| Smallest | Try on simple, repeatable work with clear checks | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.1 Flash-Lite, Mistral 5 Nano, Qwen 3.5 9B |

The exact task allowlist is in src/lib/model-catalogue.ts. A model can be cheap and still be excluded for a task. The direct DeepSeek catalogue has two models here. Its Flash model is treated as mid, so it has no separate smallest entry.

## What to check by task

- Chat — Review helpfulness, policy handling and follow-up turns.
- Classification and extraction — Check label accuracy and valid output fields.
- Summarization — Check factual coverage and missing details.
- Code generation — Run tests and review changes on real repository tasks.
- RAG — Check grounding, citations and handling of missing evidence.
- Multi-step agents — Check the full run, including tool errors and recovery.

The engine sorts eligible models by base cost. The user can keep the current model in the scenario. Before switching, run representative examples and compare quality, latency and cost per successful task.

## Evidence

The starting judgments use provider descriptions and model lists from [OpenAI](https://developers.openai.com/api/docs/pricing), [Anthropic](https://platform.claude.com/docs/en/about-claude/models/overview), [Google](https://ai.google.dev/gemini-api/docs/choosing-a-model), [Mistral](https://docs.mistral.ai/getting-started/models), [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing/) and [Together](https://docs.together.ai/docs/serverless/models).

No independent task benchmark was run for these placements. Update the allowlist after measuring your own examples.
