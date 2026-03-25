import { useEffect, useState } from "react";
import { Download, Eye } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CaseDetailsModal } from "@/components/CaseDetailsModal";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatsCard } from "@/components/StatsCard";
import { api } from "@/services/api";

const PIE_COLORS = ["#d96b2b", "#198f86"];
const BAR_COLORS = ["#198f86", "#e6a23c", "#d44b36"];

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [statsResponse, casesResponse] = await Promise.all([api.getStats(), api.getCases(25)]);
        setStats(statsResponse);
        setCases(casesResponse);
      } catch (dashboardError) {
        setError(dashboardError.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function openCase(caseId) {
    try {
      const response = await api.getCase(caseId);
      setSelectedCase(response);
    } catch (caseError) {
      setError(caseError.message || "Failed to load case details.");
    }
  }

  async function handleDownload() {
    try {
      const blob = await api.downloadCasesCsv();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "voice_scam_cases.csv";
      anchor.click();
      window.URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError.message || "Failed to download case export.");
    }
  }

  return (
    <div className="grid gap-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-title">Case Analytics Dashboard</p>
          <h2 className="mt-2 text-3xl font-bold text-ink">Stored alerts, keyword trends, and transcript history.</h2>
        </div>
        <button type="button" className="secondary-button gap-2" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          Download case logs
        </button>
      </section>

      {loading ? <LoadingSpinner label="Loading dashboard..." /> : null}
      {error ? <div className="glass-panel border border-amber-300/70 bg-amber-50 px-5 py-4 text-sm text-ink/75">{error}</div> : null}

      {stats ? (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <StatsCard
              title="Total conversations"
              value={stats.total_conversations}
              subtitle="Logged demo, upload, and monitored transcript cases"
              accent="bg-ink"
            />
            <StatsCard
              title="Scam alerts"
              value={stats.total_scam_alerts}
              subtitle="Conversations that crossed the alert threshold"
              accent="bg-ember"
            />
            <StatsCard
              title="Average risk"
              value={stats.average_risk_score}
              subtitle="Average score across recent stored cases"
              accent="bg-teal"
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
            <div className="glass-panel p-6">
              <p className="section-title">Scam vs Legitimate</p>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.scam_vs_legitimate} dataKey="value" nameKey="name" outerRadius={95} innerRadius={55}>
                      {stats.scam_vs_legitimate.map((entry, index) => (
                        <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6">
              <p className="section-title">Risk Score Distribution</p>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.risk_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe3e9" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                      {stats.risk_distribution.map((entry, index) => (
                        <Cell key={entry.name} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1fr,1.1fr]">
            <div className="glass-panel p-6">
              <p className="section-title">Top Scam Keywords</p>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.keyword_frequency} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe3e9" />
                    <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      width={110}
                    />
                    <Tooltip />
                    <Bar dataKey="value" fill="#102131" radius={[0, 12, 12, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="section-title">Recent Cases</p>
                  <p className="mt-2 text-sm text-ink/65">Stored transcript history with the latest risk snapshot.</p>
                </div>
              </div>
              <div className="space-y-3">
                {cases.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    className="rounded-2xl border border-ink/10 bg-white/80 p-4 transition hover:border-ink/20"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <span className="badge-chip">{caseItem.prediction}</span>
                          <span className="badge-chip">{caseItem.severity_label}</span>
                          <span className="badge-chip">Risk {caseItem.risk_score}</span>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-ink/72">{caseItem.transcript_preview}</p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/45">
                          {new Date(caseItem.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button type="button" className="secondary-button gap-2" onClick={() => openCase(caseItem.id)}>
                        <Eye className="h-4 w-4" />
                        Inspect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : null}

      <CaseDetailsModal caseItem={selectedCase} onClose={() => setSelectedCase(null)} />
    </div>
  );
}

