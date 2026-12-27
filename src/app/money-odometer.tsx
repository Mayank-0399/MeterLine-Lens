"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const digits = Array.from({ length: 30 }, (_, index) => index % 10);
const digitRows = digits.map((value, index) => <span key={index}>{value}</span>);
const rollTime = 420;

function DigitWheel({ digit, value }: { digit: number; value: number }) {
  const stripRef = useRef<HTMLSpanElement>(null);
  const [initial] = useState(digit);
  const last = useRef(digit);
  const lastValue = useRef(value);
  const animation = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const strip = stripRef.current;
    const direction = Math.sign(value - lastValue.current);
    lastValue.current = value;
    if (!strip || last.current === digit) return;
    last.current = digit;
    const computed = getComputedStyle(strip);
    const size = parseFloat(computed.fontSize);
    const matrix = computed.transform === "none" ? null : new DOMMatrixReadOnly(computed.transform);
    const position = matrix && size ? -matrix.m42 / size : 10 + digit;
    animation.current?.cancel();
    const middle = `translateY(-${10 + digit}em)`;
    strip.style.transform = middle;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !strip.animate) return;

    const candidates = [digit, digit + 10, digit + 20];
    const target = direction >= 0
      ? candidates.find((value) => value >= position + .01) ?? digit + 20
      : [...candidates].reverse().find((value) => value <= position - .01) ?? digit;
    const current = strip.animate([
      { transform: `translateY(-${position}em)` },
      { transform: `translateY(-${target}em)` },
    ], { duration: rollTime, easing: "cubic-bezier(.23, 1, .32, 1)" });
    animation.current = current;
    current.onfinish = () => { if (animation.current === current) animation.current = null; };
  }, [digit, value]);
  useEffect(() => () => animation.current?.cancel(), []);

  return <span className="digit-wheel"><span className="digit-strip" ref={stripRef} style={{ transform: `translateY(-${10 + initial}em)` }}>
    {digitRows}
  </span></span>;
}

export function MoneyOdometer({ value }: { value: number }) {
  const formatted = currency.format(value);
  let place = 0;
  const characters = [...formatted].reverse().map((character, index) => {
    if (/\d/.test(character)) {
      const key = `digit-${place++}`;
      return <DigitWheel key={key} digit={Number(character)} value={value}/>;
    }
    return <span key={`symbol-${index}-${character}`}>{character}</span>;
  }).reverse();
  return <span className="money-odometer"><span className="sr-only">{formatted}</span>
    <span className="odometer-visual" aria-hidden="true">{characters}</span></span>;
}

export function EstimateChange({ value, label }: { value: number; label: string }) {
  const last = useRef(value);
  const baseline = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [delta, setDelta] = useState<number | null>(null);
  useEffect(() => {
    if (last.current === value) return;
    if (baseline.current === null) baseline.current = last.current;
    last.current = value;
    const change = value - baseline.current;
    if (timer.current) clearTimeout(timer.current);
    const frame = requestAnimationFrame(() => {
      setDelta(Math.abs(change) >= .005 ? change : null);
      timer.current = setTimeout(() => { baseline.current = null; setDelta(null); }, 3500);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  if (delta === null) return null;
  return <p className="savings-change"><span>{delta > 0 ? "+" : "−"}{currency.format(Math.abs(delta))}</span> {label}</p>;
}
