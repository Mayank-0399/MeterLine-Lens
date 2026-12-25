"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/cost-engine";

export function ShareReport({ lines }: { lines: WorkloadLine[] }) {
  const [path, setPath] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setStatus(""); setPath("");
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
      const body = await response.json();
      if (!response.ok || typeof body.path !== "string") throw new Error(body.error || "Could not save the report.");
      setPath(body.path); setStatus("Public report created.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not save the report."); }
    finally { setBusy(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(new URL(path, window.location.origin).href); setStatus("Report link copied."); }
    catch { setStatus("Open the report link and copy its address from your browser."); }
  };
  return <div className="guidance-card share-card"><h3>Share this analysis</h3>
    <p>Create a public link with model choices, volumes and estimates. Workload names are replaced with numbered labels.</p>
    <div className="share-buttons"><button className="button-primary" disabled={busy} onClick={save}>{busy ? "Saving…" : "Create public report"}</button>
      {path && <><a className="text-link" href={path}>Open report</a><button className="button-quiet" onClick={copy}>Copy link</button></>}</div>
    {status && <p role="status" className="notice">{status}</p>}
  </div>;
}

export function InterestForm({ interest }: { interest: "call" | "price-drop" }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/interest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, interest, consent }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Request failed.");
      setStatus(interest === "call" ? "Your call request was saved." : "Your price update interest was saved.");
      setEmail(""); setConsent(false);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Request failed."); }
    finally { setBusy(false); }
  };
  return <div className="guidance-card"><h3>{interest === "call" ? "Discuss savings with Meterline" : "Limited savings at these inputs"}</h3>
    <p>{interest === "call" ? "Meterline can help review model fit and capacity options. Request a conversation about these estimates."
      : "Your current workload has little estimated room for savings. Register interest in future price updates."}</p>
    <form onSubmit={submit} className="interest-form">
      <label className="field">EMAIL<input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"/></label>
      <label className="consent-label"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)}/> I agree to share my email with Meterline for this request. It is stored for up to 90 days.</label>
      <button className="button-primary" disabled={busy} type="submit">{busy ? "Saving…" : interest === "call" ? "Request a call" : "Sign up for price updates"}</button>
      {status && <p role="status" className="notice">{status}</p>}
    </form>
  </div>;
}
