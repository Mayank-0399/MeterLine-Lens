import { createHash } from "node:crypto";

// Reserve the maximum cost before calling the provider. Never refund failed calls.
const RESERVE = `
local rate = tonumber(redis.call('GET', KEYS[1]) or '0')
local spend = tonumber(redis.call('GET', KEYS[2]) or '0')
if rate >= 5 then return 1 end
if spend + 50 > 500 then return 2 end
redis.call('INCR', KEYS[1])
if rate == 0 then redis.call('EXPIRE', KEYS[1], 3600) end
redis.call('INCRBY', KEYS[2], 50)
redis.call('EXPIRE', KEYS[2], 172800)
return 0`;

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export async function reserveIntake(request: Request, apiKey: string): Promise<"ok" | "rate" | "budget" | "unavailable"> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : process.env.NODE_ENV === "development" ? "local-development" : undefined;
  if (!url || !token || !ip) return "unavailable";
  const day = new Date().toISOString().slice(0, 10);
  try {
    const response = await fetch(url, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", RESERVE, "2", `meterline:{intake}:ip:${digest(ip)}`, `meterline:{intake}:budget:${digest(apiKey)}:${day}`]),
      signal: AbortSignal.timeout(4000), cache: "no-store",
    });
    if (!response.ok) return "unavailable";
    const data: { result?: number } = await response.json();
    return data.result === 0 ? "ok" : data.result === 1 ? "rate" : data.result === 2 ? "budget" : "unavailable";
  } catch { return "unavailable"; }
}
