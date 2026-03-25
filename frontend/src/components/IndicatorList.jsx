export function IndicatorList({ indicators = [], explanation = [] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
      <div className="glass-panel p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="section-title">Detected Indicators</p>
            <p className="mt-2 text-sm text-ink/65">Rule-based evidence extracted from the transcript.</p>
          </div>
        </div>
        {indicators.length ? (
          <div className="space-y-3">
            {indicators.map((indicator, index) => (
              <div key={`${indicator.phrase}-${index}`} className="rounded-2xl border border-ink/10 bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{indicator.phrase}</p>
                  <span className="badge-chip">Severity {indicator.severity}</span>
                </div>
                <p className="mt-2 text-sm text-ink/70">{indicator.description}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink/45">
                  {indicator.category.replaceAll("_", " ")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink/55">No suspicious rule-based indicators detected.</p>
        )}
      </div>

      <div className="glass-panel p-6">
        <p className="section-title">Explain Why Flagged</p>
        <div className="mt-4 space-y-4">
          {explanation.map((item) => (
            <div key={item.label} className="rounded-2xl border border-ink/10 bg-white/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-ink">{item.label}</p>
                <span className="badge-chip">{item.value}</span>
              </div>
              <p className="mt-2 text-sm text-ink/70">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

