import { ImageResponse } from "next/og";
import { getReport } from "@/lib/report-store";
import { formatUsd } from "@/lib/format-currency";

export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Meterline Lens cost analysis";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let savings: string | undefined;
  try {
    const report = await getReport(id);
    if (report) savings = formatUsd(report.result.monthlySavings);
  } catch { /* Render a generic card when storage is unavailable. */ }
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column",
      background: "#000000", color: "#f4f4f6", padding: 72, justifyContent: "space-between",
      border: "1px solid #232329",
    }}>
      <div style={{ display: "flex", fontSize: 28, color: "#f4f4f6", fontWeight: 600 }}>
        meterline <span style={{ color: "#8e8e98", marginLeft: 8, fontWeight: 400 }}>/ lens</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 22, color: "#9898a3", letterSpacing: "0.08em" }}>SHARED WORKLOAD ANALYSIS</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, marginTop: 12, color: "#f4f4f6" }}>{savings ?? "Cost report"}</div>
        <div style={{ display: "flex", fontSize: 28, color: savings ? "#4ade80" : "#9898a3", marginTop: 8 }}>{savings ? "Potential monthly savings" : "Meterline Lens"}</div>
      </div>
      <div style={{ display: "flex", fontSize: 21, color: "#9898a3" }}>Estimates depend on usage and provider terms.</div>
    </div>,
    size
  );
}
