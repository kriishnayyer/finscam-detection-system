import { ArrowRight, Mic, ShieldCheck, Upload } from "lucide-react";
import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="grid gap-8">
      <section className="grid gap-6 lg:grid-cols-[1.08fr,0.92fr]">
        <div className="glass-panel overflow-hidden p-8 sm:p-10">
          <p className="section-title">Voice-Based Financial Scam Detector</p>
          <h2 className="mt-5 max-w-2xl text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Real-time call analysis that flags scam pressure before sensitive details are shared.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/72">
            This prototype combines faster-whisper speech-to-text, a TF-IDF + Logistic Regression classifier, and
            explainable rule-based signals to detect banking, OTP, KYC, refund, and authority-impersonation scams.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/monitor" className="primary-button gap-2">
              Start Monitoring
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/monitor?mode=upload" className="secondary-button gap-2">
              <Upload className="h-4 w-4" />
              Upload Audio
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <span className="badge-chip">Real-time chunk-based monitoring</span>
            <span className="badge-chip">English + Hindi keyword coverage</span>
            <span className="badge-chip">Dashboard + case logs</span>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="glass-panel p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-ink">Live Monitoring</h3>
            <p className="mt-3 text-sm leading-7 text-ink/70">
              Capture microphone chunks or upload call recordings, then watch the transcript, scam probability, and
              alert banner update live.
            </p>
          </div>
          <div className="glass-panel p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-ink">Explainable Detection</h3>
            <p className="mt-3 text-sm leading-7 text-ink/70">
              The detector shows which keywords, urgency cues, authority claims, and sensitive-information requests
              drove the final risk score.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Hybrid ML engine",
            description: "TF-IDF + Logistic Regression for semantic classification, backed by transparent rule-based scoring.",
          },
          {
            title: "Alert-first UX",
            description: "Warning banner, suspicious phrase highlighting, and optional warning sound for high-risk calls.",
          },
          {
            title: "Reviewable case history",
            description: "Every saved case is logged into SQLite and surfaced in the dashboard for later review or export.",
          },
        ].map((item) => (
          <div key={item.title} className="glass-panel p-6">
            <p className="section-title">{item.title}</p>
            <p className="mt-4 text-sm leading-7 text-ink/70">{item.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

