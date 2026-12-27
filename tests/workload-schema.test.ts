import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { newWorkload, storedWorkspaceSchema, workspaceSchema } from "../src/lib/workload-schema";
import { POST } from "../src/app/api/intake/route";

describe("workspace and intake validation", () => {
  it("persists an empty workspace while requiring workloads for reports", () => {
    assert.equal(storedWorkspaceSchema.safeParse([]).success, true);
    assert.equal(workspaceSchema.safeParse([]).success, false);
    assert.equal(storedWorkspaceSchema.safeParse([newWorkload("a"), newWorkload("a")]).success, false);
  });
  it("accepts multiple distinct workloads", () => {
    assert.equal(workspaceSchema.safeParse([newWorkload("a"), newWorkload("b")]).success, true);
  });
  it("rejects duplicate IDs, unknown models and invalid percentages", () => {
    const line = newWorkload("a");
    assert.equal(workspaceSchema.safeParse([line, line]).success, false);
    assert.equal(workspaceSchema.safeParse([{ ...line, currentModelId: "missing" }]).success, false);
    assert.equal(workspaceSchema.safeParse([{ ...line, batchEligiblePercent: 101 }]).success, false);
  });
  it("rejects invalid intake bodies before calling a provider", async () => {
    const response = await POST(new Request("http://localhost/api/intake", {
      method: "POST", body: JSON.stringify({ description: "short" }),
    }));
    assert.equal(response.status, 400);
  });
  it("rejects oversized intake bodies", async () => {
    const response = await POST(new Request("http://localhost/api/intake", {
      method: "POST", body: JSON.stringify({ description: "a".repeat(21000) }),
    }));
    assert.equal(response.status, 400);
  });
  it("validates a provider draft and preserves the original description", async () => {
    const previous = { ...process.env };
    process.env.OPENAI_API_KEY = "test-key";
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    process.env.VERCEL = "1";
    const fetchMock = mock.method(globalThis, "fetch", async (url: string | URL | Request) => {
      if (String(url).includes("redis.example.test")) return Response.json({ result: 0 });
      return Response.json({ status: "completed", output: [{ content: [{ type: "output_text", text: JSON.stringify({
        lines: [{ name: "Support", provider: null, model: null, requestsPerMonth: 100,
          inputTokensPerRequest: null, outputTokensPerRequest: null, taskType: "chat",
          qualityRequirement: null, repeatedPrefixPercent: null, batchEligiblePercent: null, inferredFields: [] }],
        questions: ["What is the token volume?"],
      }) }] }] });
    });
    try {
      const response = await POST(new Request("http://localhost/api/intake", {
        method: "POST", headers: { "x-vercel-forwarded-for": "192.0.2.1" },
        body: JSON.stringify({ description: "We handle 100 support chats per month." }),
      }));
      assert.equal(response.status, 200);
      const draft = await response.json();
      assert.equal(draft.originalDescription, "We handle 100 support chats per month.");
      assert.equal(draft.lines[0].requestsPerMonth, 100);
      assert.equal(fetchMock.mock.callCount(), 2);
    } finally { fetchMock.mock.restore(); process.env = previous; }
  });
  it("stops before the provider when the daily budget is exhausted", async () => {
    const previous = { ...process.env };
    process.env.OPENAI_API_KEY = "test-key";
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    process.env.VERCEL = "1";
    const fetchMock = mock.method(globalThis, "fetch", async () => Response.json({ result: 2 }));
    try {
      const response = await POST(new Request("http://localhost/api/intake", {
        method: "POST", headers: { "x-vercel-forwarded-for": "192.0.2.1" },
        body: JSON.stringify({ description: "We handle support chats." }),
      }));
      assert.equal(response.status, 429);
      assert.equal(fetchMock.mock.callCount(), 1);
    } finally { fetchMock.mock.restore(); process.env = previous; }
  });
});
