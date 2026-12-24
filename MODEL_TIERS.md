# Model quality tiers

Checked 2026-12-23. These are initial product judgments for text workloads. They are not measured rankings or guarantees. Use a representative evaluation set before moving production traffic. The catalogue assigns a tier and lists the tasks for which the model is considered.

| Task | Frontier candidates | Good enough candidates | Small candidates | Judgment |
| --- | --- | --- | --- | --- |
| Chat | GPT-6.3 Astra, Claude Opus 5.6, Gemini 4 Carbon | Claude Sonnet 5.6, Gemini 4 Neon, Mistral Small 4 | GPT-6 Luna, Claude Haiku 5.5, Mistral 5 Nano | Start with smaller models for routine turns and evaluate complex dialogue separately. |
| Classification and extraction | Same frontier group | Claude Sonnet 5.6, Mistral Small 4, DeepSeek V4.1 Flash | Claude Haiku 5.5, Gemini 3.1 Flash-Lite, Qwen 3.5 9B | Small models are candidates when labels and schemas are stable. Check precision on edge cases. |
| Summarization | Same frontier group | GPT-6.1 Terra, Gemini 4 Neon, Mistral Small 4 | GPT-6 Luna, Claude Haiku 5.5, Mistral 5 Nano | Check factual coverage and long document handling before switching. |
| Code generation | GPT-6.3 Astra, GPT-6.2 Sol, Claude Opus 5.6 | Claude Sonnet 5.6, GPT-6.1 Terra, DeepSeek V4.1 Flash | No small model assumed | Evaluate tests and review quality on repository tasks. |
| RAG and Q&A | GPT-6.3 Astra, Claude Opus 5.6, Gemini 4 Carbon | Claude Sonnet 5.6, Gemini 4 Neon, Mistral Small 4 | GPT-6 Luna, Gemini 3.1 Flash-Lite, Qwen 3.5 9B | Small models suit simple grounded answers only after citation and refusal checks. |
| Multi-step agents | GPT-6.3 Astra, Claude Opus 5.6, Gemini 4 Carbon | Claude Sonnet 5.6, Together GLM 5.3 | No small model assumed | Tool use and recovery matter more than isolated answer quality. Evaluate complete trajectories. |

## Evidence and limits

Provider descriptions inform the initial assignments. [OpenAI model pricing](https://developers.openai.com/api/docs/pricing) lists the model families. [Claude model overview](https://platform.claude.com/docs/en/about-claude/models/overview) describes Opus for long running work, Sonnet for balanced capability and Haiku for high volume tasks. [Gemini model selection](https://ai.google.dev/gemini-api/docs/choosing-a-model) describes model families and latency trade-offs. [Mistral model documentation](https://docs.mistral.ai/getting-started/models) describes generalist and small models. [DeepSeek model details](https://api-docs.deepseek.com/quick_start/pricing/) lists context and tool support. [Together model list](https://docs.together.ai/docs/serverless/models) lists hosted model capabilities.

The remaining placements in `model-catalogue.ts` follow the same judgment. Kimi K3.1 Pro and GLM 5.3 are candidates for complex work, while Qwen 3.5 9B is restricted to simpler tasks. These are provisional assignments based on provider descriptions and model capabilities. No independent task benchmark has been reproduced here. DeepSeek has no separate smallest direct API model in the current price list. The catalogue does not treat its Flash model as frontier quality. Validate placements against task specific public benchmarks and the user's own examples before a production recommendation.
