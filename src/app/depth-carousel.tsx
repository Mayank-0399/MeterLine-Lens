"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

type Slide = { id: string; label: string; content: ReactNode };

export function DepthCarousel({ items, label, compact = false }: { items: Slide[]; label: string; compact?: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [direction, setDirection] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  const found = items.findIndex((item) => item.id === selectedId);
  const index = Math.max(0, found);
  const count = items.length;

  const move = (step: number) => {
    if (count < 2) return;
    const next = (index + step + count) % count;
    setDirection(step); setSelectedId(items[next].id);
  };
  const offset = (position: number) => {
    let distance = (position - index + count) % count;
    if (distance > count / 2) distance -= count;
    if (count % 2 === 0 && distance === count / 2) distance *= direction > 0 ? -1 : 1;
    return distance;
  };
  const ownEvent = (target: EventTarget | null) => target instanceof Element && target.closest("[data-depth-carousel]") === root.current;
  const setDrag = (distance: number, dragging: boolean) => {
    if (!viewport.current) return;
    viewport.current.dataset.dragging = String(dragging);
    const active = viewport.current.querySelector<HTMLElement>(":scope > .depth-slide[data-position='0']");
    if (active) active.style.translate = `${distance}px 0`;
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || !event.isPrimary || event.button !== 0 || !ownEvent(event.target)) return;
    if ((event.target as Element).closest("button, a, input, select, textarea")) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  };
  const movePointer = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (!start.dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
      start.dragging = true; event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (start.dragging) setDrag(dx, true);
  };
  const end = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    if (!start.dragging) return;
    const dx = event.clientX - start.x;
    setDrag(0, false);
    if (!cancelled && Math.abs(dx) >= 45) move(dx < 0 ? 1 : -1);
  };
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
    }
  };
  if (!count) return null;
  return <div ref={root} className={`depth-carousel${compact ? " depth-compact" : ""}`} data-depth-carousel="true" data-direction={direction}
    role="region" aria-roledescription="carousel" aria-label={label}>
    {count > 1 && <div className="depth-controls">
      <span aria-live="polite" className="depth-count">{index + 1} of {count} · {items[index].label}</span>
      <div className="depth-buttons">
        <button type="button" aria-label={`Previous ${compact ? "model" : "workload recommendation"}`} onClick={() => move(-1)}>←</button>
        <button type="button" aria-label={`Next ${compact ? "model" : "workload recommendation"}`} onClick={() => move(1)}>→</button>
      </div>
    </div>}
    <div ref={viewport} className="depth-viewport" data-single={count === 1} tabIndex={count > 1 ? 0 : undefined}
      aria-label={count > 1 ? `${label}, use left and right arrow keys to browse` : undefined}
      onKeyDown={keyDown} onPointerDown={down} onPointerMove={movePointer} onPointerUp={(event) => end(event)}
      onPointerCancel={(event) => end(event, true)} onPointerLeave={() => { if (!pointer.current?.dragging) pointer.current = null; }}>
      {items.map((item, position) => {
        const distance = offset(position);
        if (Math.abs(distance) > 1) return null;
        return <div key={item.id} className="depth-slide" role="group" data-position={distance} inert={distance !== 0}
          aria-hidden={distance !== 0 ? true : undefined} aria-roledescription="slide" aria-label={`${position + 1} of ${count}: ${item.label}`}>
          {item.content}
        </div>;
      })}
    </div>
  </div>;
}
