"use client";

import { useState, type CSSProperties } from "react";
import { modelCatalogue } from "@/lib/model-catalogue";
import type { WorkloadLine } from "@/lib/cost-engine";

const countFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function CountField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const display = Number.isFinite(value) ? countFormat.format(value) : "";
  return <label className="field count-field">{label}
    <input type="text" inputMode="numeric" autoComplete="off" value={draft ?? display}
      onFocus={(event) => { setDraft(display); event.currentTarget.select(); }}
      onBlur={() => setDraft(null)}
      onChange={(event) => {
        const raw = event.target.value.replace(/[,\s]/g, "");
        if (!/^\d*$/.test(raw) || raw.length > 15) return;
        setDraft(raw);
        onChange(raw === "" ? Number.NaN : Number(raw));
      }}/></label>;
}

export function WorkloadFields({ line, onChange }: { line: WorkloadLine; onChange: (line: WorkloadLine) => void }) {
  const update = <K extends keyof WorkloadLine>(key: K, value: WorkloadLine[K]) => onChange({ ...line, [key]: value });
  const numberField = (key: "requestsPerMonth" | "inputTokensPerRequest" | "outputTokensPerRequest", label: string) =>
    <CountField key={`${line.id}-${key}`} label={label} value={line[key] ?? 80} onChange={(value) => update(key, value)}/>;
  const range = (key: "repeatedPrefixPercent" | "batchEligiblePercent" | "easyRequestPercent" | "cacheHitRatePercent", label: string, hint: string) => {
    const value = line[key] ?? 80;
    return <div className="range-block"><div className="range-label"><span>{label}</span><strong>{value}%</strong></div>
      <input aria-label={label} aria-valuetext={`${value}%`} type="range" min="0" max="100" value={value}
        style={{ "--control-value": value } as CSSProperties}
        onChange={(event) => update(key, Number(event.target.value))}/>
      <div className="range-hint"><span>0%</span><span>{hint}</span><span>100%</span></div></div>;
  };
  return <>
    <label className="field full">Workload name<input maxLength={100} value={line.name} onChange={(event) => update("name", event.target.value)}/></label>
    <div className="field-row">
      <label className="field">Task type<select value={line.taskType} onChange={(event) => update("taskType", event.target.value as WorkloadLine["taskType"])}>
        <option value="chat">Chat / assistant</option><option value="classification-extraction">Classification & extraction</option>
        <option value="summarization">Summarization</option><option value="code-generation">Code generation</option>
        <option value="rag-qa">RAG question answering</option><option value="agentic-multistep">Multi-step agent</option>
      </select></label>
      <label className="field">Current model<select value={line.currentModelId} onChange={(event) => update("currentModelId", event.target.value)}>
        <option value="">Choose a model</option>{modelCatalogue.map((model) => <option key={model.id} value={model.id}>{model.provider} · {model.name}</option>)}
      </select></label>
    </div>
    <div className="field-row">{numberField("requestsPerMonth", "Requests per month")}
      <label className="field">Quality requirement<select value={line.qualityRequirement} onChange={(event) => update("qualityRequirement", event.target.value as WorkloadLine["qualityRequirement"])}>
        <option value="cheapest-that-works">Cheapest that works</option><option value="good-enough">Good enough</option><option value="frontier">Frontier quality</option>
      </select></label>
    </div>
    <div className="field-row">{numberField("inputTokensPerRequest", "Input tokens per request")}{numberField("outputTokensPerRequest", "Output tokens per request")}</div>
    <div className="assumptions-fields"><h4>Optimization inputs</h4>
    {range("repeatedPrefixPercent", "Repeated prompt prefix", "Share eligible for caching")}
    {line.repeatedPrefixPercent > 0 && range("cacheHitRatePercent", "Assumed cache hit rate", "Share of eligible prefix tokens read from cache")}
    {range("batchEligiblePercent", "Batch-eligible requests", "Share that can wait up to 24 hours")}
    {range("easyRequestPercent", "Easy requests", "Share suitable for a smaller model")}</div>
    <div className="scenario-settings">
      <h4>Scenario assumptions</h4>
      <label className="scenario-option"><input type="checkbox" checked={line.includeModelSwitch ?? false}
        onChange={(event) => update("includeModelSwitch", event.target.checked)}/>
        <span>Compare the suggested model<small>Changes the model for this workload. Verify answer quality before switching.</small></span></label>
      <label className="scenario-option"><input type="checkbox" checked={line.includeCommittedCapacity ?? false}
        onChange={(event) => update("includeCommittedCapacity", event.target.checked)}/>
        <span>Include a 20% capacity discount<small>Assumes a qualifying commitment. Confirm your contract terms.</small></span></label>
    </div>
  </>;
}
