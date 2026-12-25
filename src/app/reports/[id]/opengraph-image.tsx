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
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
    background: "#f1f5ed", color: "#192d29", padding: 70, justifyContent: "space-between" }}>
    <div style={{ display: "flex", fontSize: 30, color: "#147d61" }}>meterline / lens</div>
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", fontSize: 26, color: "#55705d" }}>SHARED WORKLOAD ANALYSIS</div>
      <div style={{ display: "flex", fontSize: 76 }}>{savings ?? "Cost report"}</div>
      <div style={{ display: "flex", fontSize: 30, color: "#147d61" }}>{savings ? "Potential monthly savings" : "Meterline Lens"}</div>
    </div>
    <div style={{ display: "flex", fontSize: 22, color: "#55705d" }}>Estimates depend on usage and provider terms.</div>
  </div>, size);
}
