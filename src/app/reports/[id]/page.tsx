import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { appOrigin, getReport } from "@/lib/report-store";
import { formatUsd } from "@/lib/format-currency";
import { ResultsDetails } from "../../results-details";
import { ThemeSwitcher } from "../../theme-switcher";
import { BrandMark } from "../../brand-mark";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  let report;
  try { report = await getReport(id); } catch { return { title: "Report unavailable" }; }
  if (!report) return { title: "Report not found" };
  const title = `Meterline Lens · ${formatUsd(report.result.monthlySavings)} monthly savings`;
  const image = new URL(`/reports/${id}/opengraph-image`, appOrigin()).href;
  return { title, description: "A shared estimate of language model costs and potential savings.",
    robots: { index: false, follow: false },
    openGraph: { title, description: "Explore this workload cost analysis.", images: [image] },
    twitter: { card: "summary_large_image", title, images: [image] } };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  let report;
  try { report = await getReport(id); }
  catch { return <main className="app-shell"><div className="guidance-card"><h1>Report storage unavailable</h1><p>Please try again later.</p><Link href="/">Back to workspace</Link></div></main>; }
  if (!report) notFound();
  return <main className="app-shell">
    <header className="topbar"><Link className="brand" href="/"><BrandMark/><span>meterline<span className="brand-light"> / lens</span></span></Link>
      <div className="header-tools"><Link className="text-link" href="/">Open workspace</Link><ThemeSwitcher/></div></header>
    <section className="report-hero"><p className="eyebrow">SHARED COST REPORT</p><h1>Workload analysis</h1>
      <p>Created {report.createdAt.slice(0, 10)} · Pricing checked {report.pricingChecked}</p>
      <div className="report-stats"><div><span>Current monthly</span><strong>{formatUsd(report.result.currentMonthlyCost)}</strong></div>
        <div><span>Optimized monthly</span><strong>{formatUsd(report.result.optimizedMonthlyCost)}</strong></div>
        <div><span>Potential monthly savings</span><strong>{formatUsd(report.result.monthlySavings)}</strong></div></div>
    </section>
    <div className="detail-card"><h3>Workload inputs</h3><ul className="assumption-list">{report.lines.map((line, index) =>
      <li key={line.id}>Workload {index + 1} · {line.taskType} · {line.requestsPerMonth.toLocaleString("en-US")} requests/month · {line.inputTokensPerRequest.toLocaleString("en-US")} input and {line.outputTokensPerRequest.toLocaleString("en-US")} output tokens/request · {line.qualityRequirement} · {line.repeatedPrefixPercent}% repeated prefix · {line.batchEligiblePercent}% batch eligible · {line.easyRequestPercent}% easy requests · {line.cacheHitRatePercent === undefined ? "legacy cache assumption" : `${line.cacheHitRatePercent}% assumed cache hits`} · {line.includeModelSwitch === undefined ? "legacy scenario" : `model switch ${line.includeModelSwitch ? "included" : "excluded"} · capacity discount ${line.includeCommittedCapacity ? "included" : "excluded"}`}</li>)}</ul></div>
    <ResultsDetails result={report.result} pricingChecked={report.pricingChecked}/>
    <footer><span>Meterline Lens</span><span>Estimates depend on usage and provider terms.</span></footer>
  </main>;
}
