const severityStyles = {
  Low: "text-teal",
  Medium: "text-amber-600",
  High: "text-red-600",
};

export function RiskMeter({ riskScore = 0, scamProbability = 0, severityLabel = "Low" }) {
  const percentage = Math.max(0, Math.min(100, riskScore));
  const severityClass = severityStyles[severityLabel] || "text-ink";

  return (
    <div className="glass-panel p-6">
      <p className="section-title">Risk Meter</p>
      <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-ink/10 bg-white">
          <div
            className="absolute inset-2 rounded-full"
            style={{
              background: `conic-gradient(#d96b2b ${percentage * 3.6}deg, rgba(16, 33, 49, 0.08) 0deg)`,
            }}
          />
          <div className="absolute inset-4 rounded-full bg-sand" />
          <div className="relative text-center">
            <p className="text-4xl font-bold text-ink">{percentage}</p>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/55">Risk</p>
          </div>
        </div>
        <div className="flex-1">
          <div className="mb-4 flex items-center gap-3">
            <span className="badge-chip">Scam Probability {(scamProbability * 100).toFixed(1)}%</span>
            <span className={`text-sm font-semibold ${severityClass}`}>{severityLabel} Severity</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal via-amber-500 to-red-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mt-4 text-sm text-ink/70">
            The score blends the ML classifier with rule-based severity, urgency pressure, and sensitive information
            requests.
          </p>
        </div>
      </div>
    </div>
  );
}

