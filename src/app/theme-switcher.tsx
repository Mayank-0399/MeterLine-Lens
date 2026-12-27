"use client";

import { useSyncExternalStore } from "react";

type Theme = "obsidian" | "graphite" | "midnight";
const subscribe = (callback: () => void) => {
  window.addEventListener("meterline-theme", callback);
  return () => window.removeEventListener("meterline-theme", callback);
};
const snapshot = () => document.documentElement.dataset.theme ?? "obsidian";

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => "obsidian");
  const change = (value: Theme) => {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem("meterline-theme", value);
    } catch {
      /* Theme still applies for this page. */
    }
    window.dispatchEvent(new Event("meterline-theme"));
  };
  return (
    <label className="theme-switch">
      <span className="theme-swatch" aria-hidden="true" />
      <span className="sr-only">Color theme</span>
      <select value={theme} onChange={(event) => change(event.target.value as Theme)}>
        <option value="obsidian">Obsidian</option>
        <option value="graphite">Graphite</option>
        <option value="midnight">Midnight</option>
      </select>
    </label>
  );
}
