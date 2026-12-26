"use client";

import { useSyncExternalStore } from "react";


type Theme = "graphite" | "obsidian" | "midnight";
const subscribe = (callback: () => void) => {
  window.addEventListener("meterline-theme", callback);
  return () => window.removeEventListener("meterline-theme", callback);
};
const snapshot = () => document.documentElement.dataset.theme ?? "graphite";

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => "graphite");
  const change = (value: Theme) => {
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem("meterline-theme", value); } catch { /* Theme still applies for this page. */ }
    window.dispatchEvent(new Event("meterline-theme"));
  };
  return <label className="theme-switch"><span aria-hidden="true">◐</span><span className="sr-only">Color theme</span>
    <select value={theme} onChange={(event) => change(event.target.value as Theme)}>
      <option value="graphite">Graphite</option><option value="obsidian">Obsidian</option><option value="midnight">Midnight</option>
    </select></label>;
}
