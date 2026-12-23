import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimateWorkload, type ModelPrice, type WorkloadLine } from "../src/lib/cost-engine";

const catalogue: ModelPrice[] = [
  {
    id: "small", name: "Small", provider: "Example", qualityTier: "smallest", taskTypes: ["chat"],
    inputPerMillion: 1, outputPerMillion: 2, batchDiscount: 0.5,
  },
  {
    id: "mid", name: "Mid", provider: "Example", qualityTier: "mid", taskTypes: ["chat"],
    inputPerMillion: 5, outputPerMillion: 10, cacheWritePerMillion: 6, cacheReadPerMillion: 1.5, batchDiscount: 0.5,
  },
  {
    id: "frontier", name: "Frontier", provider: "Example", qualityTier: "frontier", taskTypes: ["chat"],
    inputPerMillion: 10, outputPerMillion: 20,
  },
];

const workload: WorkloadLine = {
  id: "line-1", name: "Support chat", taskType: "chat", currentModelId: "frontier",
  requestsPerMonth: 100, inputTokensPerRequest: 1000, outputTokensPerRequest: 500,
  qualityRequirement: "good-enough", repeatedPrefixPercent: 0, batchEligiblePercent: 0, easyRequestPercent: 0,
};

describe("estimateWorkload", () => {
  it("calculates monthly input and output token spend", () => {
    const result = estimateWorkload({ ...workload, currentModelId: "small" }, catalogue, 0);
    assert.equal(result.currentMonthlyCost, 0.2);
  });

  it("selects the cheapest model that meets the quality requirement", () => {
    const result = estimateWorkload(workload, catalogue, 0);
    assert.equal(result.recommendedModel.id, "mid");
    assert.equal(result.options[0].model.id, "mid");
  });

  it("keeps frontier-only recommendations in the frontier tier", () => {
    const result = estimateWorkload({ ...workload, qualityRequirement: "frontier" }, catalogue, 0);
    assert.equal(result.recommendedModel.id, "frontier");
  });

  it("applies cache write and read prices only to repeated prefixes", () => {
    const result = estimateWorkload({ ...workload, repeatedPrefixPercent: 50 }, catalogue, 0);
    assert.ok(result.savings.promptCaching > 0);
    assert.ok(Math.abs(result.savings.promptCaching - 0.17275) < 1e-10);
  });

  it("shows a cache cost increase when cache pricing is unfavorable", () => {
    const expensiveCache = catalogue.map((model) => model.id === "mid"
      ? { ...model, cacheWritePerMillion: 20, cacheReadPerMillion: 10 }
      : model);
    const result = estimateWorkload({ ...workload, repeatedPrefixPercent: 50 }, expensiveCache, 0);
    assert.ok(result.savings.promptCaching < 0);
  });

  it("applies batch discount only to the eligible share", () => {
    const none = estimateWorkload({ ...workload, batchEligiblePercent: 0 }, catalogue, 0);
    const half = estimateWorkload({ ...workload, batchEligiblePercent: 50 }, catalogue, 0);
    assert.equal(none.savings.batchPricing, 0);
    assert.ok(Math.abs(half.savings.batchPricing - 0.25) < 1e-10);
  });

  it("does not stack batch and cache discounts without provider support", () => {
    const result = estimateWorkload({ ...workload, repeatedPrefixPercent: 50, batchEligiblePercent: 50 }, catalogue, 0);
    assert.ok(Math.abs(result.optimizedMonthlyCost - 0.663625) < 1e-10);
  });

  it("routes only the configured easy-request share to a smaller model", () => {
    const none = estimateWorkload({ ...workload, easyRequestPercent: 0 }, catalogue, 0);
    const half = estimateWorkload({ ...workload, easyRequestPercent: 50 }, catalogue, 0);
    assert.equal(none.savings.routing, 0);
    assert.equal(half.savings.routing, 0.4);
  });

  it("applies the committed-capacity discount after the other levers", () => {
    const noCommitment = estimateWorkload({ ...workload, currentModelId: "mid" }, catalogue, 0);
    const commitment = estimateWorkload({ ...workload, currentModelId: "mid" }, catalogue, 0.2);
    assert.equal(commitment.optimizedMonthlyCost, noCommitment.optimizedMonthlyCost * 0.8);
  });

  it("accounts for every lever once in the total savings", () => {
    const line = { ...workload, repeatedPrefixPercent: 50, batchEligiblePercent: 50, easyRequestPercent: 50 };
    const result = estimateWorkload(line, catalogue);
    const leverTotal = Object.values(result.savings).reduce((sum, value) => sum + value, 0);
    assert.ok(Math.abs(result.monthlySavings - leverTotal) < 1e-10);
  });

  it("rejects percentages outside the accepted range", () => {
    assert.throws(() => estimateWorkload({ ...workload, easyRequestPercent: 101 }, catalogue), RangeError);
  });

  it("rejects duplicate model identifiers", () => {
    assert.throws(() => estimateWorkload(workload, [...catalogue, catalogue[0]]), /duplicated/);
  });
});
