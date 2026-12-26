"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { estimateAllWorkloads, type WorkloadLine } from "@/lib/cost-engine";
import { modelCatalogue, PRICING_CHECKED } from "@/lib/model-catalogue";
import { intakeDraftSchema, type IntakeDraft } from "@/lib/intake-schema";
import { newWorkload, workspaceSchema } from "@/lib/workload-schema";
import { WorkloadFields } from "./workload-fields";
import { ResultsDetails } from "./results-details";
import { ShareReport } from "./share-actions";
import { ThemeSwitcher } from "./theme-switcher";

const sample: WorkloadLine = { ...newWorkload("primary"), name: "Customer support assistant", requestsPerMonth: 120000,
  inputTokensPerRequest: 1800, outputTokensPerRequest: 450, repeatedPrefixPercent: 35, batchEligiblePercent: 20, easyRequestPercent: 30 };
const storageKey = "meterline-workspace-v1";
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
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
          const parsed = workspaceSchema.safeParse(JSON.parse(saved));
          if (parsed.success) { setLines(parsed.data); setSelected(parsed.data[0].id); }
          else setStorageNotice("Saved data was invalid. The sample was restored.");
        }
      } catch { setStorageNotice("Browser storage is unavailable or invalid."); }
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const validation = useMemo(() => workspaceSchema.safeParse(lines), [lines]);
  useEffect(() => {
    if (!ready || !validation.success) return;
    try { localStorage.setItem(storageKey, JSON.stringify(validation.data)); }
    catch { queueMicrotask(() => setStorageNotice("Changes could not be saved in this browser.")); }
  }, [ready, validation]);
  const result = useMemo(() => validation.success ? estimateAllWorkloads(validation.data, modelCatalogue) : null, [validation]);
  const current = lines.find((line) => line.id === selected) ?? lines[0];
  const update = (line: WorkloadLine) => setLines((previous) => previous.map((item) => item.id === line.id ? line : item));
  const add = () => {
    if (lines.length >= 20) return;
    const line = newWorkload(crypto.randomUUID());
    setLines((previous) => [...previous, line]); setSelected(line.id);
  };
  const remove = () => {
    if (lines.length <= 1) return;
    const next = lines.filter((line) => line.id !== current.id);
    setLines(next); setSelected(next[0].id);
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
    setIntakeStatus("Reviewed workloads added.");
  };
  const reviewValid = review.length > 0 && workspaceSchema.safeParse(review.map((item) => item.line)).success;
  return <main className="app-shell min-h-screen">
    <header className="topbar"><Link className="brand" href="/" aria-label="Meterline Lens home"><span className="brand-mark">M</span><span>meterline<span className="brand-light"> / lens</span></span></Link>
      <div className="header-tools"><nav className="top-nav" aria-label="Workspace navigation"><a href="#manual-workspace">Workspace</a><a href="#analysis">Analysis</a></nav><ThemeSwitcher/></div></header>
    <section className="hero"><div><p className="eyebrow">MODEL SPEND, MADE VISIBLE</p><h1>Make every token<br/><em>earn its place.</em></h1>
      <p className="hero-copy">Compare your AI workloads, explore pricing options, and see where your spend could come down.</p></div>
      <div className="hero-orbit select-none" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core">✳</div><span className="orbit-label label-a">INPUT</span><span className="orbit-label label-b">OUTPUT</span><span className="orbit-label label-c">ROUTE</span></div></section>
    <details className="intake-panel"><summary><span><span className="eyebrow">OPTIONAL AI INTAKE</span><strong>Describe your workloads</strong></span><span className="expand-icon" aria-hidden="true">+</span></summary><div className="intake-content">
      <p>Send your description to OpenAI to create an editable draft. Avoid sensitive information. Manual entry is always available.</p>
      <label className="field">WORKLOAD DESCRIPTION<textarea maxLength={4000} value={description} onChange={(event) => setDescription(event.target.value)}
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
    <div id="manual-workspace" className="section-heading"><div><p className="eyebrow">01 — YOUR WORKLOADS</p><h2>Workload workspace</h2></div><span className="autosave"><i/> {ready ? "Saved in this browser" : "Loading"}</span></div>
    <section className="workspace">
      <div className="form-panel min-w-0"><div className="panel-title"><span className="step-number">A</span><div><h3>Workload profile</h3><p>Select a workload to edit its inputs.</p></div></div>
        <div className="workload-tabs" aria-label="Workloads">{lines.map((line, index) => <button key={line.id} aria-pressed={line.id === current.id} onClick={() => setSelected(line.id)}>{index + 1}. {line.name || "Untitled"}</button>)}</div>
        <WorkloadFields line={current} onChange={update}/>
        {!validation.success && <div className="error-box" role="alert"><strong>Check your workload inputs</strong><ul>{validation.error.issues.map((issue, index) => <li key={index}>Workload {typeof issue.path[0] === "number" ? issue.path[0] + 1 : ""} · {issue.message}</li>)}</ul></div>}
        <div className="form-actions"><button className="button-quiet" disabled={lines.length <= 1} onClick={remove}>Remove workload</button>
          <button className="button-primary" disabled={lines.length >= 20} onClick={add}>Add workload <span>+</span></button></div>
        {storageNotice && <p role="status" className="notice">{storageNotice}</p>}
      </div>
      <aside className="result-panel min-w-0"><div className="result-top"><div><p className="eyebrow">ESTIMATED MONTHLY SPEND</p><h3>Optimization snapshot</h3></div><span className="spark">✳</span></div>
        {result ? <><div className="savings-number tabular-nums">{money(result.monthlySavings)}<span>/ mo potential savings</span></div>
          <div className="cost-compare"><div><span>Current estimate</span><strong>{money(result.currentMonthlyCost)}<small>/mo</small></strong></div><div className="compare-arrow">→</div><div><span>Optimized estimate</span><strong className="green">{money(result.optimizedMonthlyCost)}<small>/mo</small></strong></div></div>
          <p className="annual-total">{money(result.annualSavings)} potential annual savings</p>
          <div className="bar-chart"><div className="bar-legend"><span><i className="legend-current"/> Current</span><span><i className="legend-opt"/> With levers</span></div>
            <div className="bar-row"><span>Monthly</span><div className="bars"><i style={{ width: "100%" }}/><i style={{ width: `${result.currentMonthlyCost ? Math.min(100, result.optimizedMonthlyCost / result.currentMonthlyCost * 100) : 0}%` }}/></div></div></div>
          <div className="line-results">{result.lines.map((line) => <div className="recommendation" key={line.lineId}><div className="rec-icon">↘</div><div><span className="rec-label">{line.name}</span><strong>{line.recommendedModel.provider} · {line.recommendedModel.name}</strong><p>{money(line.monthlySavings)} potential monthly savings</p></div></div>)}</div>
        </> : <p className="estimate-note">Complete the highlighted workload fields to calculate estimates.</p>}
        <p className="estimate-note">Standard text pricing checked {PRICING_CHECKED}. Rates and suitability vary. See PRICING_SOURCES.md for assumptions.</p>
      </aside>
    </section>
    {result && <><ResultsDetails result={result}/><ShareReport key={JSON.stringify(lines)} lines={lines}/></>}
    <footer><span>Meterline Lens <b>·</b> Make AI spend legible.</span><span>Estimates are directional. Actual usage and provider terms vary.</span></footer>
  </main>;
}
