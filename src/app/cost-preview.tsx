const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});

export function CostPreview({ current, optimized }: { current?: number; optimized?: number }) {
  const max = Math.max(current ?? 0, optimized ?? 0, 1);
  const rows = [
    { label: "Current", value: current, kind: "current" },
    { label: "Optimized", value: optimized, kind: "optimized" },
  ];
  return <div className="cost-preview" aria-hidden="true">
    <div className="preview-heading"><span>Cost comparison</span><small>USD / MONTH</small></div>
    {rows.map(({ label, value, kind }) => <div className="preview-row" key={kind}>
      <div><span>{label}</span><strong>{value === undefined ? "—" : currency.format(value)}</strong></div>
      <div className="preview-track"><i className={kind} style={{ transform: `scaleX(${Math.max(0, (value ?? 0) / max)})` }}/></div>
    </div>)}
    <div className="preview-foot">Based on workspace inputs</div>
  </div>;
}
