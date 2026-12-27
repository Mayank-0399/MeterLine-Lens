"use client";

import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import type { WorkloadLine } from "@/lib/cost-engine";

const taskLabels: Record<WorkloadLine["taskType"], string> = {
  chat: "Chat", "classification-extraction": "Classification", summarization: "Summarization",
  "code-generation": "Code generation", "rag-qa": "RAG Q&A", "agentic-multistep": "Agent",
};

function TrashIcon() {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" width="18" height="18">
    <path d="M3.5 5.5h13M7.5 5.5v-2h5v2M5.5 5.5l.7 11h7.6l.7-11M8.3 8.5v5M11.7 8.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function WorkloadList({ lines, selected, onSelect, onDelete, onAdd }: {
  lines: WorkloadLine[]; selected?: string; onSelect: (id: string) => void;
  onDelete: (id: string) => void; onAdd: () => void;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [direction, setDirection] = useState(-1);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null);
  const suppressClick = useRef(false);
  const activeIndex = Math.max(0, lines.findIndex((line) => line.id === selected));
  const active = lines[activeIndex];
  useEffect(() => { if (pending) cancelRef.current?.focus(); }, [pending]);

  const select = (index: number, step: number) => {
    if (!lines.length) return;
    const next = (index + lines.length) % lines.length;
    setPending(null); setDirection(step); onSelect(lines[next].id);
  };
  const move = (step: number) => select(activeIndex + step, step);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault(); select(event.key === "Home" ? 0 : lines.length - 1, event.key === "Home" ? -1 : 1);
    }
  };
  const dragOffset = (offset: number, dragging: boolean) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.dataset.dragging = String(dragging);
    viewport.querySelectorAll<HTMLElement>(".workload-slide").forEach((card) => { card.style.translate = `${offset}px 0`; });
  };
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || lines.length < 2) return;
    suppressClick.current = false;
    pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId, dragging: false };
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      start.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (start.dragging) dragOffset(dx, true);
  };
  const pointerEnd = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    if (!start.dragging) return;
    const dx = event.clientX - start.x;
    suppressClick.current = true;
    dragOffset(0, false);
    if (!cancelled && Math.abs(dx) >= 40) move(dx < 0 ? 1 : -1);
    window.setTimeout(() => { suppressClick.current = false; }, 0);
  };

  return <div className="workload-list-section">
    <div className="workload-list-heading"><div><h3>Workloads</h3><p>{lines.length} of 20 in this workspace</p></div>
      <button ref={addRef} className="button-primary add-workload" type="button" onClick={() => { setDirection(1); onAdd(); }} disabled={lines.length >= 20}><span aria-hidden="true">+</span> Add workload</button></div>
    {active ? <div className="workload-carousel" role="region" aria-roledescription="carousel" aria-label="Workloads">
      <div ref={viewportRef} className="carousel-viewport" data-single={lines.length === 1} onKeyDown={onKeyDown}
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={(event) => pointerEnd(event)} onPointerCancel={(event) => pointerEnd(event, true)}
        onPointerLeave={() => { if (!pointer.current?.dragging) pointer.current = null; }}
        onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
        {lines.map((line, index) => {
          let offset = (index - activeIndex + lines.length) % lines.length;
          if (offset > lines.length / 2) offset -= lines.length;
          if (lines.length % 2 === 0 && offset === lines.length / 2) offset *= direction > 0 ? -1 : 1;
          if (Math.abs(offset) > 1) return null;
          return <button key={line.id} type="button" className="workload-slide" data-offset={offset}
            aria-label={`View ${line.name || "untitled workload"}`} aria-pressed={offset === 0}
            onClick={() => { if (offset) select(index, offset); else setPending(null); }}>
            <span className="workload-name">{line.name || "Untitled workload"}</span>
            <span className="workload-meta">{taskLabels[line.taskType]} · {Number.isFinite(line.requestsPerMonth) ? line.requestsPerMonth.toLocaleString("en-US") : "—"} requests / mo</span>
          </button>;
        })}
      </div>
      <div className="carousel-tools"><div className="carousel-navigation">
        <button type="button" className="carousel-arrow" aria-label="Previous workload" disabled={lines.length < 2} onClick={() => move(-1)}>←</button>
        <span aria-live="polite">{activeIndex + 1} / {lines.length}</span>
        <button type="button" className="carousel-arrow" aria-label="Next workload" disabled={lines.length < 2} onClick={() => move(1)}>→</button>
      </div><button ref={deleteRef} type="button" className="delete-workload" aria-label={`Delete ${active.name || "untitled workload"}`} onClick={() => setPending(active.id)}><TrashIcon/><span>Delete</span></button></div>
      {pending === active.id && <div className="delete-confirm" role="group" aria-label="Confirm workload deletion">
        <p>Delete this workload from the workspace?</p><div>
          <button ref={cancelRef} type="button" className="button-quiet" onClick={() => { setPending(null); requestAnimationFrame(() => deleteRef.current?.focus()); }}>Cancel</button>
          <button type="button" className="button-danger" onClick={() => { setPending(null); onDelete(active.id); requestAnimationFrame(() => addRef.current?.focus()); }}>Delete workload</button>
        </div>
      </div>}
    </div> : <p className="empty-list">Your workspace is empty. Add a workload to start estimating costs.</p>}
  </div>;
}
