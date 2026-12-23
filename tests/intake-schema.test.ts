import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { intakeDraftSchema } from "../src/lib/intake-schema";

const validDraft = {
  originalDescription: "We have a support chat workload.",
  lines: [{
    name: "Support chat",
    provider: "OpenAI",
    model: "Example model",
    requestsPerMonth: 40000,
    inputTokensPerRequest: 800,
    outputTokensPerRequest: 220,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPercent: 60,
    batchEligiblePercent: 0,
    inferredFields: ["inputTokensPerRequest"],
  }],
  questions: [],
};

describe("intakeDraftSchema", () => {
  it("accepts a valid draft and preserves the user's fields", () => {
    const result = intakeDraftSchema.safeParse(validDraft);
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.lines[0].requestsPerMonth, 40000);
  });

  it("rejects out-of-range percentages and unexpected properties", () => {
    const badPercentage = structuredClone(validDraft);
    badPercentage.lines[0].repeatedPrefixPercent = 150;
    assert.equal(intakeDraftSchema.safeParse(badPercentage).success, false);

    const unexpectedField = { ...validDraft, cost: 1 };
    assert.equal(intakeDraftSchema.safeParse(unexpectedField).success, false);
  });
});
