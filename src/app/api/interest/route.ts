import { z } from "zod";
import { allowWrite, readJson, sameOrigin, saveLead } from "@/lib/report-store";

export const runtime = "nodejs";
const schema = z.object({ email: z.email().max(254), interest: z.enum(["call", "price-drop"]), consent: z.literal(true) }).strict();
const reply = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "This request must come from the workspace." }, 403);
  let input: z.infer<typeof schema>;
  try { input = schema.parse(await readJson(request, 2000)); }
  catch { return reply({ error: "Enter a valid email and confirm your request." }, 400); }
  const limit = await allowWrite(request, "lead");
  if (limit === "limited") return reply({ error: "Request limit reached. Try again later." }, 429);
  if (limit !== "ok") return reply({ error: "Signup is currently unavailable. Please try again later." }, 503);
  try { await saveLead(input.email, input.interest); return reply({ ok: true }, 201); }
  catch { return reply({ error: "Your request could not be saved. Please try again." }, 503); }
}
