import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { POST } from "../src/app/api/leads/route";
import { newWorkload } from "../src/lib/workload-schema";

const request = (body: object, headers: Record<string, string> = {}) => new Request("http://localhost/api/leads", {
  method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body),
});
const body = () => ({ email: "engineer@example.test", company: "Private Company", role: "Lead",
  spend: "1000-10000", consent: true, requestId: "123e4567-e89b-42d3-a456-426614174000",
  lines: [{ ...newWorkload("a"), name: "Private workload" }] });

describe("report email delivery", () => {
  it("requires consent before contacting storage", async () => {
    const response = await POST(request({ ...body(), consent: false }));
    assert.equal(response.status, 400);
  });
  it("rejects cross-site writes", async () => {
    const response = await POST(request(body(), { "sec-fetch-site": "cross-site" }));
    assert.equal(response.status, 403);
  });
  it("fails closed without a trusted production IP", async () => {
    const previous = { ...process.env };
    process.env.VERCEL = "1";
    try { assert.equal((await POST(request(body(), { "x-forwarded-for": "192.0.2.1" }))).status, 503); }
    finally { process.env = previous; }
  });
  it("keeps contact details out of the public snapshot and returns the saved link on email failure", async () => {
    const previous = { ...process.env };
    Object.assign(process.env, { VERCEL: "1", UPSTASH_REDIS_REST_URL: "https://redis.example.test",
      UPSTASH_REDIS_REST_TOKEN: "test-token", RESEND_API_KEY: "test-key", EMAIL_FROM: "test@example.test", APP_URL: "https://example.test" });
    let snapshot = "";
    let privateRecord = "";
    const fetchMock = mock.method(globalThis, "fetch", async (url: string | URL | Request, init?: RequestInit) => {
      if (String(url).includes("resend.com")) return new Response(null, { status: 503 });
      const command = JSON.parse(String(init?.body)) as string[];
      if (command[0] === "SET") { snapshot = command[2]; return Response.json({ result: "OK" }); }
      if (command[0] === "EVAL" && String(command[3]).includes("{leads}")) privateRecord = command[5];
      return Response.json({ result: 1 });
    });
    try {
      const response = await POST(request(body(), { "x-vercel-forwarded-for": "192.0.2.1" }));
      assert.equal(response.status, 202);
      const result = await response.json();
      assert.equal(result.path.split("/").length, 3);
      assert.equal(result.delivery, "failed");
      assert.ok(snapshot.includes("Workload 1"));
      assert.ok(!snapshot.includes("Private workload") && !snapshot.includes("Private Company") && !snapshot.includes("engineer@example.test"));
      assert.ok(privateRecord.includes("engineer@example.test"));
    } finally { fetchMock.mock.restore(); process.env = previous; }
  });
});
