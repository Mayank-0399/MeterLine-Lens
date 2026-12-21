# Model quality tiers

Recommendations should be grouped by workload type. A model suitable for extraction may not be suitable for code generation or multi-step work. The tiers below are the intended labels; no model has been assigned to a tier yet because the model catalogue and supporting sources still need to be researched.

| Task | Frontier | Good enough | Cheapest that works |
| --- | --- | --- | --- |
| Chat | Research required | Research required | Research required |
| Classification and extraction | Research required | Research required | Research required |
| Summarization | Research required | Research required | Research required |
| Code generation | Research required | Research required | Research required |
| RAG and Q&A | Research required | Research required | Research required |
| Agentic and multi-step | Research required | Research required | Research required |

For every placement, record the model version, provider, public benchmark or provider documentation URL, date checked, and a short explanation of the judgment. Benchmark results are evidence, not a guarantee for a particular team's prompts. The product should encourage users to test a candidate against their own evaluations before switching production traffic.

The final catalogue must include current flagship, mid-tier, and smallest practical models from OpenAI, Anthropic, Google, Mistral, DeepSeek, and at least one hosted open-weight provider. Verify model availability during the assignment week and keep price evidence in `PRICING_SOURCES.md`.
