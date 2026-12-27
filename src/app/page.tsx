"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { estimateAllWorkloads, type WorkloadLine } from "@/lib/cost-engine";
import { modelCatalogue, PRICING_CHECKED } from "@/lib/model-catalogue";
import { intakeDraftSchema, type IntakeDraft } from "@/lib/intake-schema";
import { newWorkload, storedWorkspaceSchema, workspaceSchema } from "@/lib/workload-schema";
import { WorkloadFields } from "./workload-fields";
import { ResultsDetails } from "./results-details";
import { ShareReport } from "./share-actions";
import { ThemeSwitcher } from "./theme-switcher";
import { BrandMark, ChartIcon } from "./brand-mark";
import { CostHistoryGauge } from "./cost-history-gauge";
import { WorkloadList } from "./workload-list";
import { EstimateChange, MoneyOdometer } from "./money-odometer";
import { TypewriterHeading } from "./typewriter-heading";

const sample: WorkloadLine = { ...newWorkload("primary"), name: "Customer support assistant", requestsPerMonth: 120000,
  inputTokensPerRequest: 1800, outputTokensPerRequest: 450, repeatedPrefixPercent: 35, batchEligiblePercent: 20, easyRequestPercent: 30 };
const storageKey = "meterline-workspace-v1";
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function reviewLines(draft: IntakeDraft) {
  return draft.lines.map((item, index) => {
    const match = modelCatalogue.find((model) => item.model && [model.id, model.name, model.provider + model.name]
      .some((name) => normalize(name) === normalize(item.model!)));
    const missing = Object.entries(item).filter(([, value]) => value === null).map(([key]) => key);
    if (!match) missing.push("current model");
    return {
      line: { ...newWorkload(crypto.randomUUID()), name: item.name, currentModelId: match?.id ?? "",
        taskType: item.taskType ?? "chat", qualityRequirement: item.qualityRequirement ?? "good-enough",
        requestsPerMonth: item.requestsPerMonth ?? 0, inputTokensPerRequest: item.inputTokensPerRequest ?? 0,
        outputTokensPerRequest: item.outputTokensPerRequest ?? 0, repeatedPrefixPercent: item.repeatedPrefixPercent ?? 0,
        batchEligiblePercent: item.batchEligiblePercent ?? 0, easyRequestPercent: 0 },
      note: `Draft ${index + 1}. Check all fields. Missing or unmatched values: ${missing.join(", ") || "none"}. Inferred fields: ${item.inferredFields.join(", ") || "none"}. Easy request share defaults to 0%.`,
    };
  });
}

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([sample]);
  const [selected, setSelected] = useState(sample.id);
  const [removed, setRemoved] = useState<{ line: WorkloadLine; index: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [storageNotice, setStorageNotice] = useState("");
  const [description, setDescription] = useState("");
  const [intakeStatus, setIntakeStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<Array<{ line: WorkloadLine; note: string }>>([]);
  const [questions, setQuestions] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = storedWorkspaceSchema.safeParse(JSON.parse(saved));
          if (parsed.success) { setLines(parsed.data); setSelected(parsed.data[0]?.id ?? ""); }
          else setStorageNotice("Saved data was invalid. The sample was restored.");
        }
      } catch { setStorageNotice("Browser storage is unavailable or invalid."); }
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const validation = useMemo(() => storedWorkspaceSchema.safeParse(lines), [lines]);
  useEffect(() => {
    if (!ready || !validation.success) return;
    try { localStorage.setItem(storageKey, JSON.stringify(validation.data)); }
    catch { queueMicrotask(() => setStorageNotice("Changes could not be saved in this browser.")); }
  }, [ready, validation]);
  const result = useMemo(() => validation.success && validation.data.length ? estimateAllWorkloads(validation.data, modelCatalogue) : null, [validation]);
  const current = lines.find((line) => line.id === selected) ?? lines[0];
  const update = (line: WorkloadLine) => setLines((previous) => previous.map((item) => item.id === line.id ? line : item));
  const add = () => {
    if (lines.length >= 20) return;
    const line = newWorkload(crypto.randomUUID());
    setLines((previous) => [...previous, line]);
    setSelected(line.id);
  };
  const remove = (id: string) => {
    const index = lines.findIndex((line) => line.id === id);
    if (index < 0) return;
    setRemoved({ line: lines[index], index });
    const next = lines.filter((line) => line.id !== id);
    setLines(next);
    if (selected === id) setSelected(next[Math.min(index, next.length - 1)]?.id ?? "");
  };
  const undoRemove = () => {
    if (!removed || lines.length >= 20 || lines.some((line) => line.id === removed.line.id)) return;
    const next = [...lines];
    next.splice(Math.min(removed.index, next.length), 0, removed.line);
    setLines(next); setSelected(removed.line.id); setRemoved(null);
  };
  const runIntake = async () => {
    setBusy(true); setIntakeStatus(""); setReview([]); setQuestions([]);
    try {
      const response = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description }) });
      const body = await response.json();
      if (!response.ok) throw new Error(typeof body.error === "string" ? body.error : "AI intake is unavailable. Use the manual form.");
      const draft = intakeDraftSchema.parse(body);
      setReview(reviewLines(draft)); setQuestions(draft.questions);
      setIntakeStatus("Review the draft fields before adding them to your workspace.");
    } catch (error) {
      setIntakeStatus(error instanceof Error ? error.message : "AI intake failed. Use the manual form.");
    } finally { setBusy(false); }
  };
  const applyReview = (replace: boolean) => {
    const drafts = review.map((item) => item.line);
    const next = replace ? drafts : [...lines, ...drafts];
    if (!workspaceSchema.safeParse(next).success) return;
    setLines(next); setSelected(drafts[0].id); setReview([]); setQuestions([]);
    if (replace) setRemoved(null);
    setIntakeStatus("Reviewed workloads added.");
  };
  const reviewValid = review.length > 0 && workspaceSchema.safeParse(review.map((item) => item.line)).success;
  return <main className="app-shell min-h-screen">
    <header className="topbar"><Link className="brand" href="/" aria-label="Meterline Lens home"><BrandMark/><span>meterline<span className="brand-light"> / lens</span></span></Link>
      <div className="header-tools"><nav className="top-nav" aria-label="Workspace navigation"><a href="#manual-workspace">Workloads</a><a href="#estimate">Estimate</a><a href="#analysis">Analysis</a></nav><ThemeSwitcher/></div></header>
    <section className="hero">
      <div className="hero-copy-block">
        <TypewriterHeading phrases={["Optimize cost", "LLM workspace", "Create workload", "Compare model"]} />
        <p className="hero-copy">Edit your workloads to compare monthly spend across caching, batching and routing scenarios.</p>
      </div>
      <div className="workspace-summary"><span className="summary-status"><i/> Live workspace</span>
        <strong>{lines.length} {lines.length === 1 ? "workload" : "workloads"}</strong><small>USD · monthly estimates</small></div>
    </section>
    <details className="intake-panel"><summary><span><span className="eyebrow">OPTIONAL AI INTAKE</span><strong>Describe your workloads</strong></span><span className="expand-icon" aria-hidden="true">+</span></summary><div className="intake-content">
      <p>Send your description to OpenAI to create an editable draft. Avoid sensitive information. Manual entry is always available.</p>
      <label className="field">Workload description<textarea maxLength={4000} value={description} onChange={(event) => setDescription(event.target.value)}
        placeholder="For example, we run 20,000 support chats per month with 1,500 input tokens each…"/></label>
      <button className="button-primary" disabled={busy || description.trim().length < 10} onClick={runIntake}>{busy ? "Preparing draft…" : "Draft with AI"} <span>↗</span></button>
      {intakeStatus && <p role="status" className="notice">{intakeStatus} <a href="#manual-workspace">Go to manual entry</a></p>}
      {review.length > 0 && <div className="review-panel"><h3>Review AI draft</h3>
        {questions.length > 0 && <ul>{questions.map((question, index) => <li key={index}>{question}</li>)}</ul>}
        {review.map((item, index) => <fieldset className="review-line" key={item.line.id}><legend>Draft {index + 1}</legend>
          <p className="review-note">{item.note}</p><WorkloadFields line={item.line} onChange={(line) => setReview((previous) => previous.map((entry) => entry.line.id === line.id ? { ...entry, line } : entry))}/></fieldset>)}
        <div className="form-actions"><button className="button-quiet" onClick={() => setReview([])}>Discard draft</button>
          <button className="button-primary" disabled={!reviewValid || lines.length + review.length > 20} onClick={() => applyReview(false)}>Add to workspace</button>
          <button className="button-primary" disabled={!reviewValid} onClick={() => applyReview(true)}>Replace workspace</button></div>
        {!reviewValid && <p className="review-note">Choose a model and complete all required fields before applying.</p>}
      </div>}
    </div></details>
    <div id="manual-workspace" className="section-heading"><div><h2>Workspace</h2></div><div className="workspace-status"><span className="autosave"><i/> {ready ? "Saved in this browser" : "Loading"}</span><a className="mobile-estimate-link" href="#estimate">View estimate ↓</a></div></div>
    <section className="workspace">
      <div className="form-panel min-w-0"><WorkloadList lines={lines} selected={current?.id} onSelect={setSelected} onDelete={remove} onAdd={add}/>
        {removed && <div className="undo-notice" role="status"><span>Deleted {removed.line.name || "workload"}.</span><button type="button" onClick={undoRemove} disabled={lines.length >= 20}>Undo</button></div>}
        {current && <div className="profile-fields" key={current.id}><div className="panel-title"><div><h3>Workload inputs</h3><p>Editing {current.name || "untitled workload"}</p></div></div>
          <WorkloadFields line={current} onChange={update}/></div>}
        {!validation.success && <div className="error-box" role="alert"><strong>Check your workload inputs</strong><ul>{validation.error.issues.map((issue, index) => <li key={index}>Workload {typeof issue.path[0] === "number" ? issue.path[0] + 1 : ""} · {issue.message}</li>)}</ul></div>}
        {storageNotice && <p role="status" className="notice">{storageNotice}</p>}
      </div>
      <aside id="estimate" className="result-panel min-w-0"><div className="result-top"><div><p className="eyebrow">MONTHLY ESTIMATE</p><h3>Cost comparison</h3></div><span className="spark"><ChartIcon/></span></div>
        <CostHistoryGauge value={result?.currentMonthlyCost} optimized={result?.optimizedMonthlyCost} ready={ready}/>
        {result ? <>
          <a href="#analysis" className={`scenario-summary${result.monthlySavings < 0 ? " is-increase" : ""}`}>
            <div className="summary-top-row">
              <div className="savings-number tabular-nums"><MoneyOdometer value={Math.abs(result.monthlySavings)}/><span className="savings-unit">{result.monthlySavings < 0 ? "estimated monthly cost increase" : "estimated monthly savings"}</span></div>
              <span className="summary-jump" aria-hidden="true">Breakdown →</span>
            </div>
            <div className="summary-meta-row">
              {result.currentMonthlyCost > 0 && <span className="summary-pill">{result.monthlySavings < 0 ? "+" : "−"}{(Math.abs(result.monthlySavings) / result.currentMonthlyCost * 100).toFixed(1)}% vs current</span>}
              <p className="annual-total">{money(Math.abs(result.annualSavings))} / yr {result.annualSavings < 0 ? "increase" : "potential savings"}</p>
            </div>
            {ready && <EstimateChange value={result.monthlySavings} label="in estimated savings"/>}
            {result.lines.some((line) => line.savings.routing > 0) && <p className="scenario-caption">Includes routing for the selected share of easy requests.</p>}
          </a>
          <div className="line-results">{result.lines.map((line) => {
            const stateClass = line.monthlySavings < 0 ? " is-increase" : line.monthlySavings === 0 ? " is-flat" : "";
            const icon = line.monthlySavings < 0 ? "↗" : line.monthlySavings === 0 ? "→" : "↘";
            const isSelected = current?.id === line.lineId;
            return <button type="button" className={`recommendation${stateClass}`} key={line.lineId} aria-pressed={isSelected}
              onClick={() => { setSelected(line.lineId); document.getElementById("manual-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
              <div className="rec-icon" aria-hidden="true">{icon}</div>
              <div>
                <span className="rec-label">{line.name} · Suggested model</span>
                <strong>{line.recommendedModel.provider} · {line.recommendedModel.name}</strong>
                <p>{money(Math.abs(line.monthlySavings))} {line.monthlySavings < 0 ? "estimated monthly cost increase" : "potential monthly savings in this scenario"}</p>
              </div>
              <span className="rec-chevron" aria-hidden="true">{isSelected ? "Editing" : "Edit →"}</span>
            </button>;
          })}</div>
        </> : <p className="estimate-note">{lines.length ? "Complete the highlighted workload fields to calculate estimates." : "Add a workload to see your monthly estimate."}</p>}
        <p className="estimate-note">Estimates use the selected scenario. Model changes, cache hits and contract discounts need verification. Standard text pricing checked {PRICING_CHECKED}. Rates and suitability vary. See PRICING_SOURCES.md for assumptions.</p>
      </aside>
    </section>
    {result && <><ResultsDetails result={result}/><ShareReport key={JSON.stringify(lines)} lines={lines}/></>}
    <footer><span>Meterline Lens <b>·</b> Make AI spend legible.</span><span>Estimates are directional. Actual usage and provider terms vary.</span></footer>
  </main>;
}
