"use client";

import { modelCatalogue } from "@/lib/model-catalogue";
import type { WorkloadLine } from "@/lib/cost-engine";

export function WorkloadFields({ line, onChange }: { line: WorkloadLine; onChange: (line: WorkloadLine) => void }) {
  const update = <K extends keyof WorkloadLine>(key: K, value: WorkloadLine[K]) => onChange({ ...line, [key]: value });
  const numberField = (key: "requestsPerMonth" | "inputTokensPerRequest" | "outputTokensPerRequest", label: string) =>
    <label className="field">{label}<input type="number" min="0" max="1000000000000" step="any" value={line[key]}
      onChange={(event) => update(key, event.target.value === "" ? 0 : Number(event.target.value))}/></label>;
  const range = (key: "repeatedPrefixPercent" | "batchEligiblePercent" | "easyRequestPercent", label: string, hint: string) =>
    <div className="range-block"><div className="range-label"><span>{label}</span><strong>{line[key]}%</strong></div>
      <input aria-label={label} type="range" min="0" max="100" value={line[key]} onChange={(event) => update(key, Number(event.target.value))}/>
      <div className="range-hint"><span>0%</span><span>{hint}</span><span>100%</span></div></div>;
  return <>
    <label className="field full">WORKLOAD NAME<input maxLength={100} value={line.name} onChange={(event) => update("name", event.target.value)}/></label>
    <div className="field-row">
      <label className="field">TASK TYPE<select value={line.taskType} onChange={(event) => update("taskType", event.target.value as WorkloadLine["taskType"])}>
        <option value="chat">Chat / assistant</option><option value="classification-extraction">Classification & extraction</option>
        <option value="summarization">Summarization</option><option value="code-generation">Code generation</option>
        <option value="rag-qa">RAG question answering</option><option value="agentic-multistep">Multi-step agent</option>
      </select></label>
      <label className="field">CURRENT MODEL<select value={line.currentModelId} onChange={(event) => update("currentModelId", event.target.value)}>
        <option value="">Choose a model</option>{modelCatalogue.map((model) => <option key={model.id} value={model.id}>{model.provider} · {model.name}</option>)}
      </select></label>
    </div>
    <div className="field-row">{numberField("requestsPerMonth", "REQUESTS / MONTH")}
      <label className="field">QUALITY BAR<select value={line.qualityRequirement} onChange={(event) => update("qualityRequirement", event.target.value as WorkloadLine["qualityRequirement"])}>
        <option value="cheapest-that-works">Cheapest that works</option><option value="good-enough">Good enough</option><option value="frontier">Frontier quality</option>
      </select></label>
    </div>
    <div className="field-row">{numberField("inputTokensPerRequest", "INPUT TOKENS / REQUEST")}{numberField("outputTokensPerRequest", "OUTPUT TOKENS / REQUEST")}</div>
    {range("repeatedPrefixPercent", "REPEATED PROMPT PREFIX", "Share eligible for caching")}
    {range("batchEligiblePercent", "BATCH-ELIGIBLE REQUESTS", "Share that can wait up to 24 hours")}
    {range("easyRequestPercent", "EASY REQUESTS", "Share suitable for a smaller model")}
  </>;
}
