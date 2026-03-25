export function StatsCard({ title, value, subtitle, accent = "bg-ink" }) {
  return (
    <div className="glass-panel relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-1.5 ${accent}`} />
      <p className="section-title">{title}</p>
      <p className="mt-4 text-3xl font-bold text-ink">{value}</p>
      {subtitle ? <p className="mt-2 text-sm text-ink/65">{subtitle}</p> : null}
    </div>
  );
}

