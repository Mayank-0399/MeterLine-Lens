import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimateWorkload, type ModelPrice, type WorkloadLine } from "../src/lib/cost-engine";
import { modelCatalogue } from "../src/lib/model-catalogue";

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
  cacheHitRatePercent: 99, includeModelSwitch: true, includeCommittedCapacity: true,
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

  it("uses the supplied cache hit rate instead of assuming a month of uninterrupted reuse", () => {
    const low = estimateWorkload({ ...workload, repeatedPrefixPercent: 50, cacheHitRatePercent: 0 }, catalogue, 0);
    const high = estimateWorkload({ ...workload, repeatedPrefixPercent: 50, cacheHitRatePercent: 90 }, catalogue, 0);
    assert.ok(low.savings.promptCaching < 0);
    assert.ok(high.savings.promptCaching > low.savings.promptCaching);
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

  it("keeps cache savings when a model has no batch discount", () => {
    const noBatch = catalogue.map((model) => ({ ...model, batchDiscount: undefined }));
    const none = estimateWorkload({ ...workload, repeatedPrefixPercent: 50 }, noBatch, 0);
    const eligible = estimateWorkload({ ...workload, repeatedPrefixPercent: 50, batchEligiblePercent: 100 }, noBatch, 0);
    assert.equal(eligible.optimizedMonthlyCost, none.optimizedMonthlyCost);
  });

  it("keeps the cheaper cache option when batch cannot stack", () => {
    const strongCache = catalogue.map((model) => model.id === "mid"
      ? { ...model, cacheWritePerMillion: 0, cacheReadPerMillion: 0, batchDiscount: 0.01 }
      : model);
    const cached = estimateWorkload({ ...workload, repeatedPrefixPercent: 100 }, strongCache, 0);
    const batch = estimateWorkload({ ...workload, repeatedPrefixPercent: 100, batchEligiblePercent: 100 }, strongCache, 0);
    assert.equal(batch.optimizedMonthlyCost, cached.optimizedMonthlyCost);
    assert.equal(batch.savings.batchPricing, 0);
  });

  it("includes priced models from all six provider families", () => {
    assert.equal(modelCatalogue.length, 18);
    assert.equal(new Set(modelCatalogue.map((model) => model.provider)).size, 6);
    assert.equal(new Set(modelCatalogue.map((model) => model.id)).size, 18);
    for (const model of modelCatalogue) {
      const result = estimateWorkload({ ...workload, currentModelId: model.id }, modelCatalogue, 0);
      assert.ok(Number.isFinite(result.optimizedMonthlyCost));
    }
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

  it("keeps the current model and excludes commitment until explicitly selected", () => {
    const result = estimateWorkload({ ...workload, includeModelSwitch: false, includeCommittedCapacity: false }, catalogue);
    assert.equal(result.scenarioModel.id, "frontier");
    assert.equal(result.recommendedModel.id, "mid");
    assert.equal(result.savings.modelDowngrade, 0);
    assert.equal(result.savings.committedCapacity, 0);
    assert.equal(result.optimizedMonthlyCost, result.currentMonthlyCost);
  });

  it("rejects percentages outside the accepted range", () => {
    assert.throws(() => estimateWorkload({ ...workload, easyRequestPercent: 101 }, catalogue), RangeError);
  });

  it("rejects duplicate model identifiers", () => {
    assert.throws(() => estimateWorkload(workload, [...catalogue, catalogue[0]]), /duplicated/);
  });
});
