import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { IndicatorList } from "@/components/IndicatorList";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RiskMeter } from "@/components/RiskMeter";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { api } from "@/services/api";

export function CaseDetailsPage() {
  const { caseId } = useParams();
  const [caseItem, setCaseItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCase() {
      try {
        setLoading(true);
        const response = await api.getCase(caseId);
        setCaseItem(response);
      } catch (caseError) {
        setError(caseError.message || "Failed to load case details.");
      } finally {
        setLoading(false);
      }
    }

    loadCase();
  }, [caseId]);

  if (loading) {
    return <LoadingSpinner label="Loading case..." />;
  }

  if (error) {
    return <div className="glass-panel border border-amber-300/70 bg-amber-50 px-5 py-4 text-sm text-ink/75">{error}</div>;
  }

  if (!caseItem) {
    return null;
  }

  return (
    <div className="grid gap-6">
      <div className="glass-panel p-6">
        <p className="section-title">Case Details</p>
        <h2 className="mt-2 text-3xl font-bold text-ink">Case #{caseItem.id}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge-chip">{caseItem.prediction}</span>
          <span className="badge-chip">{caseItem.severity_label}</span>
          <span className="badge-chip">Stored {new Date(caseItem.created_at).toLocaleString()}</span>
        </div>
      </div>

      <RiskMeter
        riskScore={caseItem.risk_score}
        scamProbability={caseItem.scam_probability}
        severityLabel={caseItem.severity_label}
      />
      <TranscriptPanel transcript={caseItem.transcript} indicators={caseItem.indicators} />
      <IndicatorList indicators={caseItem.indicators} explanation={caseItem.explanation} />
    </div>
  );
}

