import { z } from "zod";
import { modelCatalogue } from "./model-catalogue";
import type { WorkloadLine } from "./cost-engine";

const count = z.number({ error: "Enter a whole number." }).int().min(0).max(1_000_000_000_000);
const percent = z.number().finite().min(0).max(100);
export const workloadSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1, "Enter a workload name.").max(100),
  taskType: z.enum(["chat", "classification-extraction", "summarization", "code-generation", "rag-qa", "agentic-multistep"]),
  currentModelId: z.string().refine((id) => modelCatalogue.some((model) => model.id === id), "Choose a current model."),
  requestsPerMonth: count,
  inputTokensPerRequest: count,
  outputTokensPerRequest: count,
  qualityRequirement: z.enum(["frontier", "good-enough", "cheapest-that-works"]),
  repeatedPrefixPercent: percent,
  batchEligiblePercent: percent,
  easyRequestPercent: percent,
  cacheHitRatePercent: percent.default(80),
  includeModelSwitch: z.boolean().default(false),
  includeCommittedCapacity: z.boolean().default(false),
});

export const workspaceSchema = z.array(workloadSchema).min(1).max(20).refine(
  (lines) => new Set(lines.map((line) => line.id)).size === lines.length,
  "Workload identifiers must be unique.",
);

// A browser workspace can be empty. Reports still require at least one workload.
export const storedWorkspaceSchema = z.union([workspaceSchema, z.tuple([])]);

export function newWorkload(id: string): WorkloadLine {
  return { id, name: "New workload", taskType: "chat", currentModelId: "gpt-6.3-astra",
    requestsPerMonth: 10000, inputTokensPerRequest: 1000, outputTokensPerRequest: 300,
    qualityRequirement: "good-enough", repeatedPrefixPercent: 0, batchEligiblePercent: 0, easyRequestPercent: 0,
    cacheHitRatePercent: 80, includeModelSwitch: false, includeCommittedCapacity: false };
}
