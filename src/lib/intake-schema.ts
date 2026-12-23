import { z } from "zod";

const taskTypeSchema = z.union([
  z.enum(["chat", "classification-extraction", "summarization", "code-generation", "rag-qa", "agentic-multistep"]),
  z.null(),
]);

const qualityRequirementSchema = z.union([
  z.enum(["frontier", "good-enough", "cheapest-that-works"]),
  z.null(),
]);

export const extractedWorkloadLineSchema = z.object({
  name: z.string().trim().min(1).max(100),
  provider: z.string().max(100).nullable(),
  model: z.string().max(150).nullable(),
  requestsPerMonth: z.number().finite().nonnegative().nullable(),
  inputTokensPerRequest: z.number().finite().nonnegative().nullable(),
  outputTokensPerRequest: z.number().finite().nonnegative().nullable(),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixPercent: z.number().finite().min(0).max(100).nullable(),
  batchEligiblePercent: z.number().finite().min(0).max(100).nullable(),
  inferredFields: z.array(z.string().min(1).max(80)).max(11),
}).strict();

export const intakeDraftSchema = z.object({
  originalDescription: z.string().max(4000),
  lines: z.array(extractedWorkloadLineSchema).min(1).max(20),
  questions: z.array(z.string().max(240)).max(20),
}).strict();

export type IntakeDraft = z.infer<typeof intakeDraftSchema>;
