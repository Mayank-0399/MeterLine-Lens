"use client";

import { useRef, useState } from "react";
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
  return <div className="guidance-card share-card">
    <div className="guidance-split">
      <div className="guidance-copy">
        <h3>Share this analysis</h3>
        <p>Create a public link with model choices, volumes and estimates. Workload names are replaced with numbered labels.</p>
      </div>
      <div className="guidance-action">
        <div className="share-buttons"><button className="button-primary" disabled={busy} onClick={save}>{busy ? "Saving…" : "Create public report"}</button>
          {path && <><a className="text-link" href={path}>Open report</a><button className="button-quiet" onClick={copy}>Copy link</button></>}</div>
        {status && <p role="status" className="notice">{status}</p>}
        <EmailReport lines={lines}/>
      </div>
    </div>
  </div>;
}

function EmailReport({ lines }: { lines: WorkloadLine[] }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spend, setSpend] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [path, setPath] = useState("");
  const [busy, setBusy] = useState(false);
  const requestId = useRef<string | null>(null);
  const resetRequest = () => { requestId.current = null; setPath(""); setStatus(""); };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setStatus("");
    requestId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company: company || undefined, role: role || undefined, spend: spend || undefined,
          lines, consent, requestId: requestId.current, reportId: path ? path.split("/").pop() : undefined }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save your request.");
      if (typeof body.path === "string") setPath(body.path);
      setStatus(body.delivery === "sent" ? "Report email sent." : "Report saved. Email delivery is unavailable. Open the report or retry.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not save your request."); }
    finally { setBusy(false); }
  };
  return <details className="email-details"><summary>Email me this report</summary>
    <p>Enter your email to receive the report link. Optional details help Meterline understand your needs.</p>
    <form className="interest-form" onSubmit={submit}>
      <label className="field">Email<input type="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); resetRequest(); }}/></label>
      <label className="field">Company (optional)<input maxLength={100} value={company} onChange={(event) => { setCompany(event.target.value); resetRequest(); }}/></label>
      <label className="field">Role (optional)<input maxLength={100} value={role} onChange={(event) => { setRole(event.target.value); resetRequest(); }}/></label>
      <label className="field">Monthly LLM spend (optional)<select value={spend} onChange={(event) => { setSpend(event.target.value); resetRequest(); }}>
        <option value="">Choose a range</option><option value="under-1000">Under $1,000</option><option value="1000-10000">$1,000 to $10,000</option>
        <option value="10000-50000">$10,000 to $50,000</option><option value="over-50000">Over $50,000</option></select></label>
      <label className="consent-label"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)}/>
        I agree to share these details with Meterline to deliver the report. Contact details are stored for up to 90 days.</label>
      <button className="button-primary" disabled={busy} type="submit">{busy ? "Sending…" : path ? "Retry email" : "Send report email"}</button>
      {status && <p className="notice" role="status">{status} {path && <a href={path}>Open report</a>}</p>}
    </form>
  </details>;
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
  return <div className="guidance-card">
    <div className="guidance-split">
      <div className="guidance-copy">
        <h3>{interest === "call" ? "Discuss savings with Meterline" : "Limited savings at these inputs"}</h3>
        <p>{interest === "call" ? "Meterline can help review model fit and capacity options. Request a conversation about these estimates."
          : "Your current workload has little estimated room for savings. Register interest in future price updates."}</p>
      </div>
      <div className="guidance-action">
        <form onSubmit={submit} className="interest-form">
          <label className="field">Email<input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"/></label>
          <label className="consent-label"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)}/> I agree to share my email with Meterline for this request. It is stored for up to 90 days.</label>
          <button className="button-primary" disabled={busy} type="submit">{busy ? "Saving…" : interest === "call" ? "Request a call" : "Sign up for price updates"}</button>
          {status && <p role="status" className="notice">{status}</p>}
        </form>
      </div>
    </div>
  </div>;
}
