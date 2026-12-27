"use client";

import { useEffect, useState } from "react";

const DEFAULT_PHRASES = [
  "Optimize cost",
  "LLM workspace",
  "Create workload",
  "Compare model",
];

type Phase = "typing" | "holding" | "deleting";

export function TypewriterHeading({
  phrases = DEFAULT_PHRASES,
  typeSpeed = 58,
  deleteSpeed = 30,
  holdMs = 1750,
  pauseMs = 220,
}: {
  phrases?: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  holdMs?: number;
  pauseMs?: number;
}) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [reduced, setReduced] = useState(false);

  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), "");
  const current = phrases[phraseIndex % phrases.length] ?? "";

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const frame = requestAnimationFrame(() => setReduced(true));
      return () => cancelAnimationFrame(frame);
    }

    let timer: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (charCount < current.length) {
        const prev = current[charCount - 1];
        const delay = charCount === 0 ? pauseMs : prev === " " ? typeSpeed * 1.35 : typeSpeed;
        timer = setTimeout(() => setCharCount((c) => c + 1), delay);
      } else {
        timer = setTimeout(() => setPhase("holding"), 0);
      }
    } else if (phase === "holding") {
      timer = setTimeout(() => setPhase("deleting"), holdMs);
    } else {
      if (charCount > 0) {
        timer = setTimeout(() => setCharCount((c) => c - 1), deleteSpeed);
      } else {
        timer = setTimeout(() => {
          setPhraseIndex((i) => (i + 1) % phrases.length);
          setPhase("typing");
        }, pauseMs);
      }
    }

    return () => clearTimeout(timer);
  }, [charCount, current, deleteSpeed, holdMs, pauseMs, phase, phrases.length, typeSpeed]);

  const displayed = reduced ? phrases[0] ?? "" : current.slice(0, charCount);

  return (
    <h1 className="typewriter-heading">
      <span className="sr-only">{phrases.join(" · ")}</span>
      <span className="typewriter-ghost" aria-hidden="true">{longest}</span>
      <span className="typewriter-live" aria-hidden="true">
        {displayed}
        <span className={`typewriter-caret${phase === "holding" ? " is-holding" : ""}`} />
      </span>
    </h1>
  );
}
