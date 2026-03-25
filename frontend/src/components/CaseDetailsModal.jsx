import { X } from "lucide-react";

import { IndicatorList } from "./IndicatorList";
import { RiskMeter } from "./RiskMeter";
import { TranscriptPanel } from "./TranscriptPanel";

export function CaseDetailsModal({ caseItem, onClose }) {
  if (!caseItem) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 px-4 py-8 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[32px] bg-sand p-6 shadow-panel">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-title">Case Details</p>
            <h2 className="mt-2 text-2xl font-bold text-ink">Case #{caseItem.id}</h2>
          </div>
          <button
            type="button"
            className="rounded-full border border-ink/10 bg-white p-3 text-ink transition hover:border-ink/25"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6">
          <RiskMeter
            riskScore={caseItem.risk_score}
            scamProbability={caseItem.scam_probability}
            severityLabel={caseItem.severity_label}
          />
          <TranscriptPanel transcript={caseItem.transcript} indicators={caseItem.indicators} />
          <IndicatorList indicators={caseItem.indicators} explanation={caseItem.explanation} />
        </div>
      </div>
    </div>
  );
}

