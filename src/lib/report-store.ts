import { createHash, randomBytes } from "node:crypto";
import { estimateAllWorkloads } from "./cost-engine";
import { modelCatalogue, PRICING_CHECKED } from "./model-catalogue";
import { workspaceSchema } from "./workload-schema";

export type Report = {
  createdAt: string;
  pricingChecked: string;
  lines: ReturnType<typeof workspaceSchema.parse>;
  result: ReturnType<typeof estimateAllWorkloads>;
};

export const validReportId = (id: string) => /^[A-Za-z0-9_-]{32}$/.test(id);
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

async function redis(command: (string | number)[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Storage is not configured");
  const response = await fetch(url, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command), signal: AbortSignal.timeout(5000), cache: "no-store",
  });
  if (!response.ok) throw new Error("Storage is unavailable");
  const body: { result?: unknown; error?: string } = await response.json();
  if (body.error) throw new Error("Storage is unavailable");
  return body.result;
}

export type ContactDetails = {
  email: string;
  company?: string;
  role?: string;
  spend?: string;
};

export async function reserveEmail(email: string, requestId: string): Promise<boolean> {
  const script = `local existing = redis.call('GET', KEYS[1])
if existing then if existing == ARGV[1] then return 1 else return 0 end end
redis.call('SET', KEYS[1], ARGV[1], 'EX', 600)
return 1`;
  return await redis(["EVAL", script, "1", `meterline:mail-limit:${hash(email.toLowerCase())}`, requestId]) === 1;
}

export async function saveContactLead(details: ContactDetails, requestId: string, reportId: string, delivery: "pending" | "sent" | "failed"): Promise<void> {
  const now = Date.now();
  const record = JSON.stringify({ ...details, reportId, delivery, updatedAt: new Date(now).toISOString() });
  const script = `redis.call('SET', KEYS[1], ARGV[1], 'EX', 7776000)
redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
redis.call('ZREMRANGEBYSCORE', KEYS[2], '-inf', tonumber(ARGV[2]) - 7776000000)
redis.call('EXPIRE', KEYS[2], 7776000)
return 1`;
  if (await redis(["EVAL", script, "2", `meterline:{leads}:${requestId}`, "meterline:{leads}:index", record, now, requestId]) !== 1) {
    throw new Error("Contact could not be saved");
  }
}

const LIMIT = `local n = tonumber(redis.call('GET', KEYS[1]) or '0')
if n >= tonumber(ARGV[1]) then return 0 end
redis.call('INCR', KEYS[1])
if n == 0 then redis.call('EXPIRE', KEYS[1], 3600) end
return 1`;

export async function allowWrite(request: Request, kind: "report" | "lead"): Promise<"ok" | "limited" | "unavailable"> {
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : process.env.NODE_ENV === "development" ? "local-development" : undefined;
  if (!ip) return "unavailable";
  try {
    const result = await redis(["EVAL", LIMIT, "1", `meterline:write:${kind}:${hash(ip)}`, kind === "report" ? 20 : 5]);
    return result === 1 ? "ok" : result === 0 ? "limited" : "unavailable";
  } catch { return "unavailable"; }
}

export async function saveReport(input: unknown): Promise<string> {
  const lines = workspaceSchema.parse(input).map((line, index) => ({
    ...line, id: `workload-${index + 1}`, name: `Workload ${index + 1}`,
  }));
  const report: Report = { createdAt: new Date().toISOString(), pricingChecked: PRICING_CHECKED,
    lines, result: estimateAllWorkloads(lines, modelCatalogue) };
  const id = randomBytes(24).toString("base64url");
  const saved = await redis(["SET", `meterline:report:${id}`, JSON.stringify(report), "NX"]);
  if (saved !== "OK") throw new Error("Report could not be saved");
  return id;
}

export async function getReport(id: string): Promise<Report | null> {
  if (!validReportId(id)) return null;
  const value = await redis(["GET", `meterline:report:${id}`]);
  if (typeof value !== "string") return null;
  const report: Report = JSON.parse(value);
  if (!workspaceSchema.safeParse(report.lines).success || !Array.isArray(report.result?.lines)) return null;
  return report;
}

export async function saveLead(email: string, interest: "call" | "price-drop"): Promise<void> {
  const now = Date.now();
  const id = randomBytes(24).toString("base64url");
  const value = JSON.stringify({ email, interest, createdAt: new Date(now).toISOString() });
  const script = `redis.call('SET', KEYS[1], ARGV[1], 'EX', 7776000)
redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
redis.call('ZREMRANGEBYSCORE', KEYS[2], '-inf', tonumber(ARGV[2]) - 7776000000)
redis.call('EXPIRE', KEYS[2], 7776000)
return 1`;
  const saved = await redis(["EVAL", script, "2", `meterline:{leads}:${id}`, "meterline:{leads}:index", value, now, id]);
  if (saved !== 1) throw new Error("Lead could not be saved");
}

export async function readJson(request: Request, maxBytes = 30000): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) { await reader.cancel(); throw new Error("Body too large"); }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function appOrigin(): URL {
  const configured = process.env.APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid application URL");
  return url;
}

export function sameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return origin === appOrigin().origin || origin === new URL(request.url).origin; } catch { return false; }
}
