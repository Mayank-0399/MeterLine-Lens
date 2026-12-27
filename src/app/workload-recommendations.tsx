"use client";

import { useState } from "react";
import type { WorkloadEstimate } from "@/lib/cost-engine";
import { formatUsd } from "@/lib/format-currency";
import { DepthCarousel } from "./depth-carousel";

const tradeoffs = {
  frontier: "More capacity for complex work. Usually costs more.",
  mid: "Balances cost and capability. Evaluate harder cases.",
  smallest: "Lower cost for routine tasks. Check quality on edge cases.",
};

function modelName(model: WorkloadEstimate["currentModel"]) {
  return `${model.provider} · ${model.name}`;
}

function RecommendationCard({ line, index }: { line: WorkloadEstimate; index: number }) {
  const scenario = line.scenarioModel ?? line.currentModel;
  const routed = line.routingModel && line.routedPercent > 0 ? line.routedPercent : 0;
  const percent = line.currentMonthlyCost > 0 ? line.monthlySavings / line.currentMonthlyCost * 100 : null;
  const increase = line.monthlySavings < 0;
  return <article className="recommendation-card recommendation-dashboard">
    <div className="recommendation-title">
      <div className="recommendation-kicker"><span>Workload {index + 1}</span><small><i/> In workspace</small></div>
      <h3>{line.name}</h3>
    </div>
    <div className="recommendation-metrics">
      <div className="recommendation-metric"><span>Current · {line.currentModel.name}</span>
        <strong>{formatUsd(line.currentMonthlyCost)} <small>/ mo</small></strong><p>Base estimate</p></div>
      <div className="recommendation-metric"><span>Scenario · {scenario.name}</span>
        <strong>{formatUsd(line.optimizedMonthlyCost)} <small>/ mo</small></strong><p>Selected scenario</p></div>
      <div className={`recommendation-metric recommendation-savings${increase ? " is-increase" : ""}`}>
        <span>{increase ? "Estimated increase" : "Potential savings"}</span>
        <strong>{formatUsd(Math.abs(line.monthlySavings))} <small>/ mo</small></strong>
        <p>{formatUsd(Math.abs(line.annualSavings))} / year</p>
        {percent !== null && <b className="recommendation-percent">{percent > 0 ? "−" : percent < 0 ? "+" : ""}{Math.abs(percent).toFixed(1)}%</b>}
      </div>
    </div>
    <div className="recommendation-insights">
      <div className="recommendation-insight">
        <h4><span className="insight-icon" aria-hidden="true">◇</span> Suggested model · {modelName(line.recommendedModel)}</h4>
        <p>Lowest base cost among catalogue models meeting the selected task and quality tier.</p>
        <div className="insight-foot">Model change contribution · <strong>{formatUsd(line.savings.modelDowngrade)} / mo</strong></div>
      </div>
      <div className="recommendation-insight">
        <h4>Routing split</h4>
        <div className="routing-track" aria-hidden="true"><i style={{ width: `${100 - routed}%` }}/><i style={{ width: `${routed}%` }}/></div>
        <div className="routing-labels"><span><b>{100 - routed}%</b> {scenario.name}</span>
          {routed > 0 && line.routingModel && <span><b>{routed}%</b> {line.routingModel.name}</span>}</div>
        <p>{routed > 0 && line.routingModel
          ? `Assumes ${routed}% of requests use ${modelName(line.routingModel)}.`
          : "All requests use the scenario model. No routing savings included."}</p>
      </div>
    </div>
    <div className="recommendation-models">
      <h4>Top eligible models</h4>
      {line.options.map(({ model, monthlyCost }, optionIndex) => <div className="recommendation-model" key={model.id}>
        <span className="option-rank">{optionIndex + 1}</span>
        <div><strong>{modelName(model)}</strong> <span className="tier-pill">{model.qualityTier} tier</span>
          <p>${model.inputPerMillion} in / ${model.outputPerMillion} out per 1M tokens · {tradeoffs[model.qualityTier]}</p></div>
        <b>{formatUsd(monthlyCost)}<small> / mo base</small></b>
      </div>)}
    </div>
    <details className="recommendation-details"><summary>View cost breakdown</summary>
      <dl>{([
        ["Model choice", line.savings.modelDowngrade], ["Prompt caching", line.savings.promptCaching],
        ["Batch pricing", line.savings.batchPricing], ["Routing", line.savings.routing],
        ["Committed capacity", line.savings.committedCapacity],
      ] as const).map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{formatUsd(amount ?? 0)} / mo</dd></div>)}</dl>
    </details>
  </article>;
}

function exportCsv(lines: WorkloadEstimate[]) {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = typeof value === "string" && /^[\s]*[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [["Workload", "Current model", "Scenario model", "Current USD/month", "Scenario USD/month", "Savings USD/month", "Savings USD/year"],
    ...lines.map((line) => [line.name, modelName(line.currentModel), modelName(line.scenarioModel ?? line.currentModel),
      Number(line.currentMonthlyCost.toFixed(2)), Number(line.optimizedMonthlyCost.toFixed(2)),
      Number(line.monthlySavings.toFixed(2)), Number(line.annualSavings.toFixed(2))])];
  const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = "meterline-workloads.csv"; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function WorkloadRecommendations({ lines }: { lines: WorkloadEstimate[] }) {
  const [query, setQuery] = useState("");
  const filtered = lines.map((line, index) => ({ line, index })).filter(({ line }) =>
    `${line.name} ${modelName(line.currentModel)} ${modelName(line.recommendedModel)}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="recommendations-section" aria-labelledby="recommendations-heading">
    <div className="recommendations-header"><h3 id="recommendations-heading">Workload recommendations</h3>
      <div className="recommendations-tools">
        <label className="recommendation-search"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>
          <span className="sr-only">Search workloads or models</span><input type="search" placeholder="Search workloads" value={query} onChange={(event) => setQuery(event.target.value)}/></label>
        <button type="button" className="recommendation-export" disabled={!filtered.length} onClick={() => exportCsv(filtered.map(({ line }) => line))}>Export CSV</button>
      </div>
    </div>
    {filtered.length ? <DepthCarousel key={query.trim().toLowerCase()} label="Workload recommendations"
      items={filtered.map(({ line, index }) => ({ id: line.lineId, label: line.name, content: <RecommendationCard line={line} index={index}/> }))}/>
      : <p className="recommendation-empty" role="status">No workloads match your search. Try another name or model.</p>}
  </section>;
}
