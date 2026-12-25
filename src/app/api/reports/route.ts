import { z } from "zod";
import { workspaceSchema } from "@/lib/workload-schema";
import { allowWrite, readJson, sameOrigin, saveReport } from "@/lib/report-store";

export const runtime = "nodejs";
const bodySchema = z.object({ lines: workspaceSchema }).strict();
const reply = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "This request must come from the workspace." }, 403);
  let input: z.infer<typeof bodySchema>;
  try { input = bodySchema.parse(await readJson(request)); }
  catch { return reply({ error: "Check the workload fields before sharing." }, 400); }
  const limit = await allowWrite(request, "report");
  if (limit === "limited") return reply({ error: "Report limit reached. Try again later." }, 429);
  if (limit !== "ok") return reply({ error: "Report storage is unavailable. Please try again later." }, 503);
  try {
    const id = await saveReport(input.lines);
    return reply({ path: `/reports/${id}` }, 201);
  } catch { return reply({ error: "The report could not be saved. Please try again later." }, 503); }
}
