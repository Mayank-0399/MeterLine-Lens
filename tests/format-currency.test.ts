import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatUsd } from "../src/lib/format-currency";

describe("formatUsd", () => {
  it("formats a whole-dollar amount", () => {
    assert.equal(formatUsd(1250), "$1,250.00");
  });

  it("formats cents to two decimal places", () => {
    assert.equal(formatUsd(12.5), "$12.50");
  });

  it("formats zero", () => {
    assert.equal(formatUsd(0), "$0.00");
  });

  it("rejects non-finite input", () => {
    assert.throws(() => formatUsd(Number.NaN), RangeError);
    assert.throws(() => formatUsd(Number.POSITIVE_INFINITY), RangeError);
  });
});
