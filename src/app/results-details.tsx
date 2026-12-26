import type { estimateAllWorkloads, SavingsBreakdown } from "@/lib/cost-engine";
import { formatUsd } from "@/lib/format-currency";
import { PRICING_CHECKED } from "@/lib/model-catalogue";
import { InterestForm } from "./share-actions";

type Result = ReturnType<typeof estimateAllWorkloads>;
const labels: Record<keyof SavingsBreakdown, string> = {
  modelDowngrade: "Model choice", promptCaching: "Prompt caching", batchPricing: "Batch pricing",
  routing: "Routing", committedCapacity: "Committed capacity",
};
const tradeoffs = {
  frontier: "More capacity for complex work. Usually costs more.",
  mid: "Balances cost and capability. Evaluate harder cases.",
  smallest: "Lower cost for routine tasks. Check quality on edge cases.",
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
          <div className="lever-track" aria-hidden="true"><i className={item.value < 0 ? "negative-bar" : ""} style={{ width: `${Math.abs(item.value) / scale * 100}%` }}/></div>
        </li>)}</ul>
        <p className="detail-total">Total monthly change <strong>{formatUsd(result.monthlySavings)}</strong></p>
        <p className="detail-muted">Annual savings at the same usage and rates: {formatUsd(result.annualSavings)}.</p>
      </div>
      <div className="detail-card"><h3>Assumptions</h3><ul className="assumption-list">
        <li>Standard text prices checked {pricingChecked}. Context limits, regional rates and tool charges can change the bill.</li>
        <li>Cache estimates assume a shared prefix is written once and reused within its retention window.</li>
        <li>Batch savings apply only to the share that can wait. Discounts stack with cache only where supported in the catalogue.</li>
        <li>Easy requests can route to a smaller model. Check that its answers meet your quality requirements.</li>
        <li>Committed capacity assumes a further 20% reduction. Actual eligibility and contract terms vary.</li>
      </ul></div>
    </div>
    <h3 className="subheading">Workload recommendations</h3>
    <div className="workload-details">{result.lines.map((line, index) => <article className="detail-card" key={line.lineId}>
      <p className="eyebrow">WORKLOAD {index + 1}</p><h3>{line.name}</h3>
      <div className="line-costs"><div><span>Current · {line.currentModel.name}</span><strong>{formatUsd(line.currentMonthlyCost)} / mo</strong></div>
        <div><span>Recommended · {line.recommendedModel.name}</span><strong>{formatUsd(line.optimizedMonthlyCost)} / mo</strong></div>
        <div><span>Potential savings</span><strong>{formatUsd(line.monthlySavings)} / mo</strong><small>{formatUsd(line.annualSavings)} / year</small></div></div>
      <p className="detail-muted">The recommended model has the lowest base token cost among candidates meeting the selected task and quality bar. The optimized estimate includes applicable savings levers.</p>
      <h4>Top eligible models</h4><div className="option-list">{line.options.map(({ model, monthlyCost }, optionIndex) => <div className="model-option" key={model.id}>
        <span className="option-rank">{optionIndex + 1}</span><div><strong>{model.provider} · {model.name}</strong><span>{model.qualityTier} tier · ${model.inputPerMillion} in / ${model.outputPerMillion} out per 1M tokens</span>
          <p>{tradeoffs[model.qualityTier]}</p></div><b>{formatUsd(monthlyCost)}<small> / mo base</small></b>
      </div>)}</div>
    </article>)}</div>
    {result.monthlySavings > 1000 ? <InterestForm interest="call"/> :
      result.monthlySavings < 50 ? <InterestForm interest="price-drop"/> :
      <div className="guidance-card"><h3>Review before switching</h3><p>Run your own evaluation on representative requests and check provider terms before moving traffic.</p></div>}
  </section>;
}
