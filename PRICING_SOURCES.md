# Pricing sources

The calculator must use published provider prices, with a source and check date for every value. Do not use remembered prices or estimates from third-party comparison sites as the engine's source of truth. Prices change, so refresh this file during the submission week and show the data date in the result.

## Catalogue status

No prices have been entered in the calculator yet. The following official provider pages are starting points for research. Confirm that each page covers the exact model and pricing mode before adding a value.

| Provider | Official pricing source | Checked |
| --- | --- | --- |
| OpenAI | [API pricing](https://openai.com/api/pricing/) | Not checked for this catalogue |
| Anthropic | [API pricing](https://www.anthropic.com/pricing) | Not checked for this catalogue |
| Google Gemini | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) | Not checked for this catalogue |
| Mistral | [La Plateforme pricing](https://mistral.ai/pricing) | Not checked for this catalogue |
| DeepSeek | [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing) | Not checked for this catalogue |
| Groq | [Groq pricing](https://groq.com/pricing/) | Not checked for this catalogue |

## Entry format

For each model, record input and output price per million tokens. Where offered, record cache write, cache read, and batch prices separately. Note applicable context limits or eligibility rules if they affect the estimate.

```text
## Provider — YYYY-MM-DD
- Model: input $X / output $Y per 1M tokens — official URL — checked YYYY-MM-DD
- Prompt cache write: $X per 1M tokens — official URL — checked YYYY-MM-DD
- Prompt cache read: $X per 1M tokens — official URL — checked YYYY-MM-DD
- Batch: $X or discount rule — official URL — checked YYYY-MM-DD
```

Every catalogue value used by the engine must have a matching entry here. If a provider does not publish a lever price or the workload does not meet its eligibility conditions, leave that saving out and explain why in the report.
