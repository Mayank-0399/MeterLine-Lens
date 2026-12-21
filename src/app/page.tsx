export default function Home() {
  return (
    <main className="shell">
      <header className="masthead">
        <a className="brand" href="/" aria-label="Meterline Lens home">
          <span className="mark" aria-hidden="true">M</span>
          <span>Meterline <strong>Lens</strong></span>
        </a>
        <span className="tag">LLM cost optimizer</span>
      </header>
      <section className="hero">
        <p className="eyebrow">WORKLOAD ANALYSIS</p>
        <h1>Find the savings in your LLM stack.</h1>
        <p className="intro">Compare model choices and pricing options for your workload, with clear assumptions behind every estimate.</p>
        <div className="panel">
          <h2>Workload workspace</h2>
          <p>The workload editor and cost analysis are being prepared.</p>
        </div>
      </section>
    </main>
  );
}
