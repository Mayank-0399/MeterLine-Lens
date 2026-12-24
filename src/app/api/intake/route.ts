import { z } from "zod";
import { intakeDraftSchema } from "@/lib/intake-schema";
import { INTAKE_OUTPUT_SCHEMA, INTAKE_PROMPT } from "@/lib/intake-prompt";
import { reserveIntake } from "@/lib/intake-limits";

export const runtime = "nodejs";
const bodySchema = z.object({ description: z.string().trim().min(10).max(4000) }).strict();
const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

// Bound the stream as well as the parsed description, including chunked requests.
async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 20000) { await reader.cancel(); throw new Error("Body too large"); }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function POST(request: Request) {
  let parsed: ReturnType<typeof bodySchema.safeParse>;
  try { parsed = bodySchema.safeParse(await readBody(request)); }
  catch { return fail("Enter a description of up to 4,000 characters.", 400); }
  if (!parsed.success) return fail("Enter a description between 10 and 4,000 characters.", 400);
  const key = process.env.OPENAI_API_KEY;
  if (!key) return fail("AI intake is unavailable. You can still use the manual form.", 503);
  const providerBody = JSON.stringify({
    model: "gpt-6.3-astra", store: false, max_output_tokens: 2000,
    input: [{ role: "system", content: INTAKE_PROMPT }, { role: "user", content: parsed.data.description }],
    text: { format: { type: "json_schema", name: "workload_draft", strict: true, schema: INTAKE_OUTPUT_SCHEMA } },
  });
  // At $8 input and $40 output per million, 40 KB of input plus framing and
  // 2,000 output tokens fit within the reserved $0.50 at standard short rates.
  if (Buffer.byteLength(providerBody, "utf8") > 40000) return fail("Description is too large.", 400);
  const reservation = await reserveIntake(request, key);
  if (reservation === "rate") return fail("Intake limit reached. Try again later or use the manual form.", 429);
  if (reservation === "budget") return fail("Daily AI budget reached. Use the manual form or try tomorrow.", 429);
  if (reservation !== "ok") return fail("AI intake protection is unavailable. Use the manual form.", 503);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: providerBody, signal: AbortSignal.timeout(20000), cache: "no-store",
    });
    if (!response.ok) throw new Error("Provider error");
    const data: { status?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> } = await response.json();
    if (data.status !== "completed") throw new Error("Incomplete response");
    const output = data.output?.flatMap((item) => item.content ?? []).find((item) => item.type === "output_text")?.text;
    if (!output) throw new Error("No output");
    const draft = intakeDraftSchema.parse({ ...JSON.parse(output), originalDescription: parsed.data.description });
    return Response.json(draft, { headers: { "Cache-Control": "no-store" } });
  } catch { return fail("AI intake could not complete. Your description is still available for manual entry.", 502); }
}
