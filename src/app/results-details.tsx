import type { estimateAllWorkloads, SavingsBreakdown } from "@/lib/cost-engine";
import { formatUsd } from "@/lib/format-currency";
import { PRICING_CHECKED } from "@/lib/model-catalogue";
import { InterestForm } from "./share-actions";
import { WorkloadRecommendations } from "./workload-recommendations";

type Result = ReturnType<typeof estimateAllWorkloads>;
const labels: Record<keyof SavingsBreakdown, string> = {
  modelDowngrade: "Model choice", promptCaching: "Prompt caching", batchPricing: "Batch pricing",
  routing: "Routing", committedCapacity: "Committed capacity",
};
export function ResultsDetails({ result, pricingChecked = PRICING_CHECKED }: { result: Result; pricingChecked?: string }) {
  const levers = (Object.keys(labels) as Array<keyof SavingsBreakdown>).map((key) => ({
    key, label: labels[key], value: result.lines.reduce((sum, line) => sum + line.savings[key], 0),
  }));
  const scale = Math.max(1, ...levers.map((item) => Math.abs(item.value)));
  return <section id="analysis" className="details-section" aria-labelledby="details-heading">
    <div className="section-heading"><div><p className="eyebrow">02 — COST ANALYSIS</p><h2 id="details-heading">Where savings come from</h2></div></div>
    <div className="details-grid">
      <div className="detail-card"><h3>Monthly savings breakdown</h3><p className="detail-muted">Each contribution is applied in order. A negative value increases cost.</p>
        <ul className="lever-list">{levers.map((item) => <li key={item.key}>
          <div><span>{item.label}</span><strong className={item.value < 0 ? "negative" : ""}>{formatUsd(item.value)}</strong></div>
          <div className="lever-track" aria-hidden="true"><i className={item.value < 0 ? "negative-bar" : ""} style={{ transform: `scaleX(${Math.abs(item.value) / scale})` }}/></div>
        </li>)}</ul>
        <p className="detail-total">Total monthly change <strong className={result.monthlySavings < 0 ? "negative" : ""}>{formatUsd(result.monthlySavings)}</strong></p>
        <p className="detail-muted">Annual savings at the same usage and rates: {formatUsd(result.annualSavings)}.</p>
      </div>
      <div className="detail-card"><h3>Assumptions</h3><ul className="assumption-list">
        <li>Standard text prices checked {pricingChecked}. Context limits, regional rates and tool charges can change the bill.</li>
        <li>Cache estimates use the assumed hit rate for eligible prefix tokens. Misses are billed at the write rate where available.</li>
        <li>Batch savings apply only to the share that can wait. Discounts stack with cache only where supported in the catalogue.</li>
        <li>Easy requests can route to a smaller model. Check that its answers meet your quality requirements.</li>
        <li>Committed capacity is included only when selected. The assumed 20% reduction depends on your contract.</li>
        <li>Model tiers are estimates of suitability. Validate a suggested model on representative requests before switching.</li>
      </ul></div>
    </div>
    <WorkloadRecommendations lines={result.lines}/>
    {result.monthlySavings > 1000 ? <InterestForm interest="call"/> :
      result.monthlySavings < 50 ? <InterestForm interest="price-drop"/> :
      <div className="guidance-card"><h3>Review before switching</h3><p>Run your own evaluation on representative requests and check provider terms before moving traffic.</p></div>}
  </section>;
}
