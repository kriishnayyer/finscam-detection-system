import { useEffect, useRef, useState } from "react";
import { Play, ShieldAlert, Square, Volume2, VolumeX } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { AlertBanner } from "@/components/AlertBanner";
import { AudioUploader } from "@/components/AudioUploader";
import { IndicatorList } from "@/components/IndicatorList";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RiskMeter } from "@/components/RiskMeter";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { useMicrophoneMonitor } from "@/hooks/useMicrophoneMonitor";
import { api } from "@/services/api";

function appendTranscript(previousText, nextChunk) {
  if (!nextChunk || nextChunk.startsWith("No clear speech detected")) {
    return previousText;
  }
  if (!previousText) {
    return nextChunk;
  }
  if (previousText.includes(nextChunk)) {
    return previousText;
  }
  return `${previousText} ${nextChunk}`.trim();
}

function splitScenarioIntoChunks(transcript) {
  return transcript
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function playWarningTone() {
  if (typeof window === "undefined" || !window.AudioContext) {
    return;
  }

  const audioContext = new window.AudioContext();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  gainNode.gain.setValueAtTime(0.001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.4);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.42);
}

export function LiveMonitoringPage() {
  const [searchParams] = useSearchParams();
  const [transcript, setTranscript] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [demoScenarios, setDemoScenarios] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeScenarioId, setActiveScenarioId] = useState("");
  const intervalRef = useRef(null);
  const lastAlertRef = useRef(false);

  async function analyzeCurrentTranscript(nextTranscript, source = "text", saveCase = false) {
    if (!nextTranscript.trim()) {
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await api.analyzeTranscript({
        transcript: nextTranscript,
        source,
        save_case: saveCase,
      });
      setAnalysis(result);

      if (result.alert && soundEnabled && !lastAlertRef.current) {
        playWarningTone();
      }
      lastAlertRef.current = Boolean(result.alert);
    } catch (analysisError) {
      setError(analysisError.message || "Failed to analyze transcript.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  const microphone = useMicrophoneMonitor({
    async onChunk(blob, chunkIndex) {
      const response = await api.transcribeChunk(blob, chunkIndex);
      setTranscript((current) => {
        const nextTranscript = appendTranscript(current, response.transcript);
        void analyzeCurrentTranscript(nextTranscript, "microphone", false);
        return nextTranscript;
      });
    },
  });

  useEffect(() => {
    async function loadDemoScenarios() {
      try {
        const response = await api.getDemoScenarios();
        setDemoScenarios(response);
        if (response.length) {
          setActiveScenarioId(response[0].id);
        }
      } catch (scenarioError) {
        setError(scenarioError.message || "Failed to load demo scenarios.");
      }
    }

    loadDemoScenarios();
  }, []);

  useEffect(() => {
    if (searchParams.get("mode") === "upload") {
      setError("Upload mode is ready. Choose a call recording below to process it.");
    }
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  async function handleFileSelected(file) {
    setError("");
    setIsUploading(true);
    try {
      const response = await api.processAudio(file, "upload");
      setTranscript(response.transcript);
      setAnalysis(response.analysis);
      lastAlertRef.current = Boolean(response.analysis.alert);
      if (response.analysis.alert && soundEnabled) {
        playWarningTone();
      }
    } catch (uploadError) {
      setError(uploadError.message || "Failed to process uploaded audio.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleRunScenario() {
    const scenario = demoScenarios.find((item) => item.id === activeScenarioId);
    if (!scenario) {
      return;
    }

    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }

    setError("");
    setTranscript("");
    setAnalysis(null);
    lastAlertRef.current = false;
    const chunks = splitScenarioIntoChunks(scenario.transcript);
    let pointer = 0;

    intervalRef.current = window.setInterval(() => {
      pointer += 1;
      const nextTranscript = chunks.slice(0, pointer).join(" ");
      setTranscript(nextTranscript);
      void analyzeCurrentTranscript(nextTranscript, "demo", pointer === chunks.length);

      if (pointer >= chunks.length) {
        window.clearInterval(intervalRef.current);
      }
    }, 1300);
  }

  function resetSession() {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }
    if (microphone.isRecording) {
      microphone.stopRecording();
    }
    setTranscript("");
    setAnalysis(null);
    setError("");
    lastAlertRef.current = false;
  }

  return (
    <div className="grid gap-6">
      <section className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <div className="glass-panel p-6 sm:p-7">
          <p className="section-title">Live Monitoring Console</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="primary-button gap-2"
              onClick={() => {
                setError("");
                microphone.startRecording();
              }}
              disabled={microphone.isRecording}
            >
              <Play className="h-4 w-4" />
              Start microphone monitoring
            </button>
            <button
              type="button"
              className="secondary-button gap-2"
              onClick={microphone.stopRecording}
              disabled={!microphone.isRecording}
            >
              <Square className="h-4 w-4" />
              Stop monitoring
            </button>
            <button type="button" className="secondary-button gap-2" onClick={() => setSoundEnabled((value) => !value)}>
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              Warning sound {soundEnabled ? "On" : "Off"}
            </button>
            <button type="button" className="secondary-button" onClick={resetSession}>
              Reset session
            </button>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-ink/10 bg-white/70 p-5">
              <p className="text-sm font-semibold text-ink">Microphone Mode</p>
              <p className="mt-2 text-sm leading-7 text-ink/70">
                Records 4-second browser audio chunks and sends them to `/transcribe` for near real-time monitoring.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="badge-chip">{microphone.isRecording ? "Recording" : "Idle"}</span>
                <span className="badge-chip">{microphone.isSupported ? "Browser supported" : "Fallback required"}</span>
              </div>
            </div>

            <AudioUploader onFileSelected={handleFileSelected} isLoading={isUploading} />
          </div>

          <div className="mt-5 rounded-3xl border border-ink/10 bg-white/70 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Demo Mode</p>
                <p className="mt-2 text-sm leading-7 text-ink/70">
                  Simulates a phone-call conversation by streaming built-in transcript chunks across the monitoring UI.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <select
                  value={activeScenarioId}
                  onChange={(event) => setActiveScenarioId(event.target.value)}
                  className="rounded-full border border-ink/15 bg-white px-4 py-3 text-sm font-medium text-ink outline-none"
                >
                  {demoScenarios.map((scenario) => (
                    <option key={scenario.id} value={scenario.id}>
                      {scenario.title} ({scenario.label})
                    </option>
                  ))}
                </select>
                <button type="button" className="secondary-button gap-2" onClick={handleRunScenario}>
                  <ShieldAlert className="h-4 w-4" />
                  Run demo scenario
                </button>
              </div>
            </div>
          </div>
        </div>

        <RiskMeter
          riskScore={analysis?.risk_score || 0}
          scamProbability={analysis?.scam_probability || 0}
          severityLabel={analysis?.severity_label || "Low"}
        />
      </section>

      {error || microphone.error ? (
        <div className="glass-panel border border-amber-300/70 bg-amber-50 px-5 py-4 text-sm text-ink/75">
          {error || microphone.error}
        </div>
      ) : null}

      {isAnalyzing || isUploading ? <LoadingSpinner label="Processing conversation..." /> : null}

      <AlertBanner
        alert={Boolean(analysis?.alert)}
        message={analysis?.alert_message}
        warning={analysis?.warning}
      />

      <TranscriptPanel transcript={transcript} indicators={analysis?.indicators || []} />
      <IndicatorList indicators={analysis?.indicators || []} explanation={analysis?.explanation || []} />
    </div>
  );
}

