import { AlertTriangle, ShieldAlert } from "lucide-react";

export function AlertBanner({ alert, message, warning }) {
  if (!alert) {
    return (
      <div className="glass-panel flex items-center gap-3 border border-teal/20 bg-teal/5 px-5 py-4">
        <ShieldAlert className="h-5 w-5 text-teal" />
        <div>
          <p className="text-sm font-semibold text-ink">No critical alert</p>
          <p className="text-sm text-ink/65">The current transcript does not cross the high-risk alert threshold.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel flex items-start gap-3 border border-ember/30 bg-amber-50 px-5 py-4">
      <AlertTriangle className="mt-0.5 h-5 w-5 text-ember" />
      <div>
        <p className="text-sm font-semibold text-ink">{message}</p>
        <p className="text-sm text-ink/70">{warning}</p>
      </div>
    </div>
  );
}

