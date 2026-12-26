import { z } from "zod";
import { workspaceSchema } from "@/lib/workload-schema";
import { allowWrite, getReport, readJson, reserveEmail, sameOrigin, saveContactLead, saveReport } from "@/lib/report-store";
import { sendReportEmail } from "@/lib/report-email";

export const runtime = "nodejs";
const schema = z.object({
  email: z.email().max(254), company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(), spend: z.enum(["under-1000", "1000-10000", "10000-50000", "over-50000"]).optional(),
  lines: workspaceSchema, consent: z.literal(true), requestId: z.uuid(),
  reportId: z.string().regex(/^[A-Za-z0-9_-]{32}$/).optional(),
}).strict();
const reply = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "This request must come from the workspace." }, 403);
  let input: z.infer<typeof schema>;
  try { input = schema.parse(await readJson(request)); }
  catch { return reply({ error: "Check your email and workload details." }, 400); }
  const limit = await allowWrite(request, "lead");
  if (limit === "limited") return reply({ error: "Request limit reached. Try again later." }, 429);
  if (limit !== "ok") return reply({ error: "Report delivery is unavailable. Please try again later." }, 503);
  try {
    if (!await reserveEmail(input.email, input.requestId)) return reply({ error: "A report was recently requested for this email. Try again in 10 minutes." }, 429);
    let reportId = input.reportId;
    if (reportId && !await getReport(reportId)) return reply({ error: "The saved report could not be found." }, 404);
    if (!reportId) reportId = await saveReport(input.lines);
    const details = { email: input.email, company: input.company, role: input.role, spend: input.spend };
    await saveContactLead(details, input.requestId, reportId, "pending");
    const sent = await sendReportEmail(input.email, reportId, input.requestId);
    await saveContactLead(details, input.requestId, reportId, sent ? "sent" : "failed").catch(() => undefined);
    return reply({ path: `/reports/${reportId}`, delivery: sent ? "sent" : "failed" }, sent ? 201 : 202);
  } catch { return reply({ error: "Your request could not be saved. Please try again." }, 503); }
}
