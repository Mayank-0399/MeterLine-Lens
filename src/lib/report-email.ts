import { appOrigin, validReportId } from "./report-store";

export async function sendReportEmail(email: string, reportId: string, requestId: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !validReportId(reportId)) return false;
  const url = new URL(`/reports/${reportId}`, appOrigin()).href;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `meterline-report-${requestId}` },
      body: JSON.stringify({ from, to: [email], subject: "Your Meterline Lens report",
        text: `Your cost analysis is ready. Open your report here: ${url}\n\nAnyone with the link can view the report.` }),
      signal: AbortSignal.timeout(8000), cache: "no-store",
    });
    return response.ok;
  } catch { return false; }
}
