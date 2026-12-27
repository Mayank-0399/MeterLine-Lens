export type QualityTier = "smallest" | "mid" | "frontier";
export type QualityRequirement = "frontier" | "good-enough" | "cheapest-that-works";
export type TaskType =
  | "chat"
  | "classification-extraction"
  | "summarization"
  | "code-generation"
  | "rag-qa"
  | "agentic-multistep";

export interface ModelPrice {
  id: string;
  name: string;
  provider: string;
  qualityTier: QualityTier;
  taskTypes: TaskType[];
  inputPerMillion: number;
  outputPerMillion: number;
  cacheWritePerMillion?: number;
  cacheReadPerMillion?: number;
  batchDiscount?: number;
  batchStacksWithCache?: boolean;
}

export interface WorkloadLine {
  id: string;
  name: string;
  taskType: TaskType;
  currentModelId: string;
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
  easyRequestPercent: number;
  cacheHitRatePercent?: number;
  includeModelSwitch?: boolean;
  includeCommittedCapacity?: boolean;
}

export interface SavingsBreakdown {
  modelDowngrade: number;
  promptCaching: number;
  batchPricing: number;
  routing: number;
  committedCapacity: number;
}

export interface WorkloadEstimate {
  lineId: string;
  name: string;
  currentModel: ModelPrice;
  recommendedModel: ModelPrice;
  scenarioModel: ModelPrice;
  routingModel?: ModelPrice;
  routedPercent: number;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savings: SavingsBreakdown;
  options: Array<{ model: ModelPrice; monthlyCost: number }>;
}

const QUALITY_RANK: Record<QualityTier, number> = { smallest: 1, mid: 2, frontier: 3 };
const MINIMUM_RANK: Record<QualityRequirement, number> = {
  frontier: 3,
  "good-enough": 2,
  "cheapest-that-works": 1,
};
const MILLION = 1_000_000;

function assertPercent(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${name} must be between 0 and 100.`);
  }
}

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number.`);
  }
}

function baseMonthlyCost(line: WorkloadLine, model: ModelPrice): number {
  const inputTokens = line.requestsPerMonth * line.inputTokensPerRequest;
  const outputTokens = line.requestsPerMonth * line.outputTokensPerRequest;
  return (inputTokens * model.inputPerMillion + outputTokens * model.outputPerMillion) / MILLION;
}

function cachedMonthlyCost(line: WorkloadLine, model: ModelPrice): number {
  const base = baseMonthlyCost(line, model);
  const prefixShare = line.repeatedPrefixPercent / 100;
  if (prefixShare === 0 || line.requestsPerMonth <= 1 || model.cacheReadPerMillion === undefined) {
    return base;
  }

  const inputTokens = line.requestsPerMonth * line.inputTokensPerRequest;
  const prefixTokens = inputTokens * prefixShare;
  const uncachedTokens = inputTokens - prefixTokens;
  const writePrice = model.cacheWritePerMillion ?? model.inputPerMillion;
  // Cache hits depend on reuse within the provider TTL. Treat misses as writes.
  const hitRate = (line.cacheHitRatePercent ?? 0) / 100;
  const prefixCost = prefixTokens * (hitRate * model.cacheReadPerMillion + (1 - hitRate) * writePrice);
  const uncachedInputCost = uncachedTokens * model.inputPerMillion;
  const outputCost = line.requestsPerMonth * line.outputTokensPerRequest * model.outputPerMillion;
  return (prefixCost + uncachedInputCost + outputCost) / MILLION;
}

function costAfterCacheAndBatch(line: WorkloadLine, model: ModelPrice): number {
  const beforeCache = baseMonthlyCost(line, model);
  const afterCache = cachedMonthlyCost(line, model);
  const eligibleShare = line.batchEligiblePercent / 100;
  const discount = model.batchDiscount ?? 0;
  if (discount === 0 || eligibleShare === 0) return afterCache;
  if (model.batchStacksWithCache) return afterCache * (1 - eligibleShare * discount);

  const batchCost = beforeCache * (1 - discount);
  return afterCache * (1 - eligibleShare) + Math.min(afterCache, batchCost) * eligibleShare;
}

function validateLine(line: WorkloadLine): void {
  assertNonNegative("Requests per month", line.requestsPerMonth);
  assertNonNegative("Input tokens per request", line.inputTokensPerRequest);
  assertNonNegative("Output tokens per request", line.outputTokensPerRequest);
  assertPercent("Repeated prefix percentage", line.repeatedPrefixPercent);
  assertPercent("Batch-eligible percentage", line.batchEligiblePercent);
  assertPercent("Easy-request percentage", line.easyRequestPercent);
  assertPercent("Cache hit rate", line.cacheHitRatePercent ?? 0);
}

function validateCatalogue(catalogue: ModelPrice[]): void {
  const ids = new Set<string>();
  for (const model of catalogue) {
    if (!model.id || ids.has(model.id)) throw new Error(`Model id '${model.id}' is empty or duplicated.`);
    ids.add(model.id);
    assertNonNegative(`${model.name} input price`, model.inputPerMillion);
    assertNonNegative(`${model.name} output price`, model.outputPerMillion);
    if (model.cacheWritePerMillion !== undefined) assertNonNegative(`${model.name} cache-write price`, model.cacheWritePerMillion);
    if (model.cacheReadPerMillion !== undefined) assertNonNegative(`${model.name} cache-read price`, model.cacheReadPerMillion);
    if (model.batchDiscount !== undefined) assertPercent(`${model.name} batch discount`, model.batchDiscount * 100);
  }
}

export function estimateWorkload(
  line: WorkloadLine,
  catalogue: ModelPrice[],
  commitmentDiscount = 0.2,
): WorkloadEstimate {
  validateLine(line);
  assertPercent("Committed-capacity discount", commitmentDiscount * 100);
  if (catalogue.length === 0) throw new Error("The model catalogue is empty.");
  validateCatalogue(catalogue);

  const modelById = new Map(catalogue.map((model) => [model.id, model]));
  const currentModel = modelById.get(line.currentModelId);
  if (!currentModel) throw new Error(`Current model '${line.currentModelId}' is missing from the catalogue.`);

  const minimumRank = MINIMUM_RANK[line.qualityRequirement];
  const eligible = catalogue
    .filter((model) => model.taskTypes.includes(line.taskType) && QUALITY_RANK[model.qualityTier] >= minimumRank)
    .map((model) => ({ model, monthlyCost: baseMonthlyCost(line, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost || a.model.name.localeCompare(b.model.name));
  if (eligible.length === 0) throw new Error(`No model meets the ${line.qualityRequirement} requirement for ${line.taskType}.`);

  const recommendedModel = eligible[0].model;
  const currentMonthlyCost = baseMonthlyCost(line, currentModel);
  const scenarioModel = line.includeModelSwitch ? recommendedModel : currentModel;
  const modelCost = baseMonthlyCost(line, scenarioModel);
  const modelDowngrade = currentMonthlyCost - modelCost;

  const preCache = modelCost;
  const postCache = cachedMonthlyCost(line, scenarioModel);
  const promptCaching = preCache - postCache;

  const postBatch = costAfterCacheAndBatch(line, scenarioModel);
  const batchPricing = Math.max(0, postCache - postBatch);

  const routeCandidate = catalogue
    .filter((model) => model.taskTypes.includes(line.taskType) && model.qualityTier === "smallest")
    .map((model) => ({ model, monthlyCost: costAfterCacheAndBatch(line, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)[0];
  const routeShare = line.easyRequestPercent / 100;
  const routing = routeCandidate && routeShare > 0
    ? Math.max(0, (postBatch - routeCandidate.monthlyCost) * routeShare)
    : 0;
  const postRouting = Math.max(0, postBatch - routing);
  const beforeCommitment = postRouting;
  const optimizedMonthlyCost = beforeCommitment * (1 - (line.includeCommittedCapacity ? commitmentDiscount : 0));
  const committedCapacity = beforeCommitment - optimizedMonthlyCost;
  const totalSavings = currentMonthlyCost - optimizedMonthlyCost;

  return {
    lineId: line.id,
    name: line.name,
    currentModel,
    recommendedModel,
    scenarioModel,
    routingModel: routing > 0 ? routeCandidate?.model : undefined,
    routedPercent: routing > 0 ? line.easyRequestPercent : 0,
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings: totalSavings,
    annualSavings: totalSavings * 12,
    savings: { modelDowngrade, promptCaching, batchPricing, routing, committedCapacity },
    options: eligible.slice(0, 3),
  };
}

export function estimateAllWorkloads(
  lines: WorkloadLine[],
  catalogue: ModelPrice[],
  commitmentDiscount = 0.2,
) {
  const estimates = lines.map((line) => estimateWorkload(line, catalogue, commitmentDiscount));
  return {
    lines: estimates,
    currentMonthlyCost: estimates.reduce((sum, item) => sum + item.currentMonthlyCost, 0),
    optimizedMonthlyCost: estimates.reduce((sum, item) => sum + item.optimizedMonthlyCost, 0),
    monthlySavings: estimates.reduce((sum, item) => sum + item.monthlySavings, 0),
    annualSavings: estimates.reduce((sum, item) => sum + item.annualSavings, 0),
  };
}
