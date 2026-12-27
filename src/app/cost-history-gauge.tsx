"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatUsd } from "@/lib/format-currency";
import { MoneyOdometer } from "./money-odometer";

type FocusMetric = "current" | "optimized";

function chartCeiling(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  const fraction = value / magnitude;
  return magnitude * (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10);
}

// Keep SVG coordinates and labels identical during server rendering and hydration.
const coordinate = (value: number) => Number(value.toFixed(3));
function compactUsd(value: number) {
  const units = ["", "K", "M", "B", "T", "Q"];
  const index = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(value, 1)) / 3)));
  return `$${Number((value / 1000 ** index).toPrecision(3))}${units[index]}`;
}

export function CostHistoryGauge({ value, optimized, ready }: { value?: number; optimized?: number; ready: boolean }) {
  const last = useRef<number | null>(null);
  const burstStart = useRef<number | null>(null);
  const lastEdit = useRef(0);
  const initialized = useRef(false);
  const [previous, setPrevious] = useState<number | null>(null);
  const [focused, setFocused] = useState<FocusMetric>("current");

  useEffect(() => {
    if (!ready || value === undefined) return;
    if (!initialized.current || last.current === null) {
      initialized.current = true;
      last.current = value;
      return;
    }
    if (Math.abs(value - last.current) < 0.005) return;
    const now = performance.now();
    // Keep one reference while a user types or drags a slider continuously.
    if (burstStart.current === null || now - lastEdit.current > 1000) burstStart.current = last.current;
    const reference = burstStart.current;
    last.current = value;
    lastEdit.current = now;
    const frame = requestAnimationFrame(() => setPrevious(reference));
    return () => cancelAnimationFrame(frame);
  }, [ready, value]);

  if (value === undefined || optimized === undefined) return null;
  const ceiling = chartCeiling(Math.max(value, optimized, 1));
  const offset = (amount: number) => 100 - Math.min(100, Math.max(0, (amount / ceiling) * 100));
  const arcStyle = (amount: number) => ({ "--gauge-offset": offset(amount), strokeDashoffset: offset(amount) }) as CSSProperties;

  const activeAmount = focused === "current" ? value : optimized;
  const activeLabel = focused === "current" ? "Current cost" : "Optimized cost";
  const share = ceiling > 0 ? Math.min(100, Math.max(0, Math.round((activeAmount / ceiling) * 100))) : 0;
  const toggleMetric = () => setFocused((prev) => (prev === "current" ? "optimized" : "current"));

  return (
    <section className="cost-history" aria-label="Monthly cost comparison" data-focus={focused}>
      <div className="gauge-heading">
        <div>
          <h4>Monthly cost comparison</h4>
          <p>Click a ring or metric to inspect</p>
        </div>
        <span className="gauge-live"><i /> Live</span>
      </div>

      <div className="gauge-plot">
        <svg viewBox="0 0 260 144" className="gauge-svg" aria-hidden="true">
          {Array.from({ length: 13 }, (_, index) => {
            const angle = Math.PI * (1 - index / 12);
            const major = index === 0 || index === 6 || index === 12;
            const r1 = major ? 113 : 115;
            const r2 = major ? 121 : 120;
            return (
              <line
                key={index}
                x1={coordinate(130 + Math.cos(angle) * r1)}
                y1={coordinate(130 - Math.sin(angle) * r1)}
                x2={coordinate(130 + Math.cos(angle) * r2)}
                y2={coordinate(130 - Math.sin(angle) * r2)}
                className={major ? "gauge-tick gauge-tick-major" : "gauge-tick"}
              />
            );
          })}
          <path d="M26 130 A104 104 0 0 1 234 130" className="gauge-track" />
          <path d="M45 130 A85 85 0 0 1 215 130" className="gauge-track gauge-track-inner" />
          {optimized > 0 && (
            <path
              d="M45 130 A85 85 0 0 1 215 130"
              pathLength="100"
              className="gauge-optimized"
              style={arcStyle(optimized)}
              onClick={() => setFocused("optimized")}
            />
          )}
          {value > 0 && (
            <path
              d="M26 130 A104 104 0 0 1 234 130"
              pathLength="100"
              className="gauge-current"
              style={arcStyle(value)}
              onClick={() => setFocused("current")}
            />
          )}
        </svg>

        <button
          type="button"
          className={`gauge-center${focused === "optimized" ? " is-optimized" : ""}`}
          onClick={toggleMetric}
          aria-label={`${activeLabel}: ${formatUsd(activeAmount)} per month. Click to switch to ${focused === "current" ? "optimized" : "current"} cost.`}
        >
          <span>{activeLabel}</span>
          <strong>
            {activeAmount >= 1_000_000_000 ? compactUsd(activeAmount) : <MoneyOdometer value={activeAmount} />}
          </strong>
          <small>per month · {share}% of scale</small>
        </button>
      </div>

      <div className="gauge-scale" aria-hidden="true">
        <span>$0</span>
        <span>{compactUsd(ceiling / 2)}</span>
        <span>{compactUsd(ceiling)}</span>
      </div>

      <div className="gauge-values" role="group" aria-label="Select cost ring">
        <button
          type="button"
          className="gauge-stat-btn"
          aria-pressed={focused === "current"}
          data-metric="current"
          onClick={() => setFocused("current")}
        >
          <span><i className="gauge-key-current" /> Current</span>
          <strong>{formatUsd(value)} <small>/ mo</small></strong>
        </button>
        <button
          type="button"
          className="gauge-stat-btn"
          aria-pressed={focused === "optimized"}
          data-metric="optimized"
          onClick={() => setFocused("optimized")}
        >
          <span><i className="gauge-key-optimized" /> Optimized</span>
          <strong>{formatUsd(optimized)} <small>/ mo</small></strong>
        </button>
      </div>

      {value >= 1_000_000_000 && <p className="gauge-note">Current estimate {formatUsd(value)} / mo</p>}
      {previous !== null && <p className="gauge-note">Before last edit · {formatUsd(previous)} / mo</p>}
    </section>
  );
}
