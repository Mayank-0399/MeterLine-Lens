import type { ModelPrice, QualityTier, TaskType } from "./cost-engine";

export const PRICING_CHECKED = "2026-12-23";

const all: TaskType[] = ["chat", "classification-extraction", "summarization", "code-generation", "rag-qa", "agentic-multistep"];
const practical: TaskType[] = ["chat", "classification-extraction", "summarization", "code-generation", "rag-qa"];
const light: TaskType[] = ["chat", "classification-extraction", "summarization", "rag-qa"];

function model(id: string, name: string, provider: string, qualityTier: QualityTier,
  inputPerMillion: number, outputPerMillion: number, taskTypes: TaskType[],
  discounts: Partial<Pick<ModelPrice, "cacheReadPerMillion" | "cacheWritePerMillion" | "batchDiscount" | "batchStacksWithCache">> = {},
): ModelPrice {
  return { id, name, provider, qualityTier, inputPerMillion, outputPerMillion, taskTypes, ...discounts };
}

const openai = (read: number, write: number) => ({ cacheReadPerMillion: read, cacheWritePerMillion: write, batchDiscount: 0.5, batchStacksWithCache: true });
const claude = openai;

// Standard USD per million text tokens. See PRICING_SOURCES.md for limits and sources.
export const modelCatalogue: ModelPrice[] = [
  model("gpt-6.3-astra", "GPT-6.3 Astra", "OpenAI", "frontier", 8, 40, all, openai(0.4, 10)),
  model("gpt-6.2-sol", "GPT-6.2 Sol", "OpenAI", "frontier", 2, 10, all, openai(0.1, 2.5)),
  model("gpt-6.1-terra", "GPT-6.1 Terra", "OpenAI", "mid", 1, 5, practical, openai(0.05, 1.25)),
  model("gpt-6-luna", "GPT-6 Luna", "OpenAI", "smallest", 0.1, 0.5, light, openai(0.01, 0.125)),
  model("claude-opus-5.6", "Claude Opus 5.6", "Anthropic", "frontier", 4, 20, all, claude(0.2, 5)),
  model("claude-sonnet-5.6", "Claude Sonnet 5.6", "Anthropic", "mid", 2, 10, all, claude(0.1, 2.5)),
  model("claude-haiku-5.5", "Claude Haiku 5.5", "Anthropic", "smallest", 0.1, 0.5, light, claude(0.01, 0.125)),
  model("gemini-4-carbon", "Gemini 4 Carbon", "Google", "frontier", 4, 20, all, { batchDiscount: 0.5 }),
  model("gemini-4-neon", "Gemini 4 Neon", "Google", "mid", 3, 15, practical, { batchDiscount: 0.5 }),
  model("gemini-3.1-flash-lite", "Gemini 3.1 Flash-Lite", "Google", "smallest", 0.25, 1.5, light, { batchDiscount: 0.5 }),
  model("mistral-large-4", "Mistral Large 4", "Mistral", "frontier", 0.7, 2.1, all, { cacheReadPerMillion: 0.07, batchDiscount: 0.5 }),
  model("mistral-small-4", "Mistral Small 4", "Mistral", "mid", 0.15, 0.6, practical, { batchDiscount: 0.5 }),
  model("mistral-5-nano", "Mistral 5 Nano", "Mistral", "smallest", 0.105, 0.3, light, { cacheReadPerMillion: 0.0125, batchDiscount: 0.5 }),
  model("deepseek-v4-pro", "DeepSeek V4 Pro", "DeepSeek", "frontier", 1.32, 3.96, all, { cacheReadPerMillion: 0.044 }),
  model("deepseek-flash", "DeepSeek V4.1 Flash", "DeepSeek", "mid", 0.3, 1.2, practical, { cacheReadPerMillion: 0.006 }),
  model("together-kimi-k3.1", "Kimi K3.1 Pro", "Together", "frontier", 2, 10, all, { cacheReadPerMillion: 0.2 }),
  model("together-glm-5.3", "GLM 5.3", "Together", "mid", 1.26, 3.96, all, { cacheReadPerMillion: 0.234 }),
  model("together-qwen-3.5-9b", "Qwen 3.5 9B", "Together", "smallest", 0.17, 0.25, light),
];
