# Voice-Based Financial Scam Detector

Voice-Based Financial Scam Detector is a lightweight end-to-end project that monitors phone-call-like audio, converts speech to text, analyzes scam language patterns, scores risk in real time, and stores flagged cases in a review dashboard.

It is designed for:

- final-year B.Tech major project demonstrations
- hackathon submissions
- local student execution without cloud-heavy dependencies
- explainable scam detection rather than black-box-only output

## 1. Project Architecture

### High-Level Flow

1. Audio enters from microphone chunks, uploaded recordings, or built-in demo scenarios.
2. FastAPI receives the audio or transcript.
3. `faster-whisper` performs speech-to-text for uploaded/live audio chunks.
4. The hybrid scam detector analyzes transcript text using:
   - rule-based scam indicator extraction
   - TF-IDF + Logistic Regression classification
   - weighted risk scoring
5. The backend returns:
   - `Scam` / `Legitimate`
   - confidence score
   - scam probability
   - risk score from `0-100`
   - severity label
   - detected indicators
6. Suspicious cases are optionally logged into SQLite.
7. The React dashboard visualizes alerts, recent cases, risk distribution, and keyword analytics.

### Backend Design

- `FastAPI`: REST API, validation, routing, and CORS
- `SQLite`: case logging and dashboard history
- `faster-whisper`: open-source speech-to-text pipeline
- `scikit-learn`: TF-IDF + Logistic Regression baseline scam classifier
- `regex + custom rules`: scam indicator extraction with English + Hindi-romanized terms

### Frontend Design

- `React + Vite`: fast development and modular UI
- `Tailwind CSS`: responsive design system
- `Recharts`: dashboard analytics charts
- Browser `MediaRecorder`: chunk-based near real-time microphone simulation

## 2. Folder Tree

```text
voice-scam-detector/
├── backend/
│   ├── __init__.py
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── db.py
│   │   ├── main.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── case_record.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── analyze.py
│   │   │   ├── cases.py
│   │   │   ├── health.py
│   │   │   └── transcribe.py
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── analysis.py
│   │   │   └── case.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── analysis_service.py
│   │   │   ├── case_service.py
│   │   │   ├── stats_service.py
│   │   │   └── transcription_service.py
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── helpers.py
│   │       └── text.py
│   ├── data/
│   │   ├── legit_samples.json
│   │   └── scam_samples.json
│   └── ml/
│       ├── __init__.py
│       ├── feature_engineering.py
│       ├── inference.py
│       ├── train_model.py
│       └── saved_models/
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── components/
│       │   ├── AlertBanner.jsx
│       │   ├── AppShell.jsx
│       │   ├── AudioUploader.jsx
│       │   ├── CaseDetailsModal.jsx
│       │   ├── IndicatorList.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── RiskMeter.jsx
│       │   ├── StatsCard.jsx
│       │   └── TranscriptPanel.jsx
│       ├── hooks/
│       │   └── useMicrophoneMonitor.js
│       ├── pages/
│       │   ├── CaseDetailsPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── HomePage.jsx
│       │   └── LiveMonitoringPage.jsx
│       ├── services/
│       │   └── api.js
│       ├── index.css
│       └── main.jsx
├── postcss.config.cjs
├── tailwind.config.cjs
├── sample_audio/
│   ├── README.md
│   ├── legit_demo_placeholder.wav
│   └── scam_demo_placeholder.wav
├── .gitignore
├── package.json
├── README.md
└── requirements.txt
```

## 3. Implementation Plan

The project was implemented in this order:

1. Defined backend/frontend architecture, folder structure, and API contracts.
2. Built the FastAPI backend with routes for transcription, transcript analysis, case history, stats, and CSV export.
3. Implemented the ML pipeline using:
   - synthetic scam and legitimate transcripts
   - TF-IDF vectorization
   - Logistic Regression classifier
   - rule-based indicator extraction
   - weighted risk scoring
4. Built the React frontend with:
   - Home page
   - Live Monitoring page
   - Dashboard page
   - Case details modal/page
5. Added demo scenarios, sample data, placeholder audio files, and project documentation.

## 4. Core Features

### Real-Time Voice Processing

- microphone monitoring via browser audio chunks
- uploaded `.wav`, `.mp3`, `.m4a`, `.ogg`, or `.webm` files
- near real-time transcript updates
- fallback to demo mode if microphone access is denied

### Scam Detection Engine

- suspicious keyword extraction
- urgency and coercion language detection
- OTP, PIN, CVV, Aadhaar, UPI, and bank credential detection
- fake authority indicator detection
- KYC freeze, refund, lottery, cashback, and payment-pressure pattern detection
- scam probability, confidence, and risk score generation
- legitimate safety language handling like “do not share OTP” to reduce false positives

### Alerting

- instant visual alert banner
- optional warning beep
- suspicious transcript highlighting
- “Do not share OTP / bank details” warning text

### Dashboard / Case Review

- total conversations analyzed
- total scam alerts
- recent stored cases
- scam vs legitimate chart
- risk distribution chart
- keyword frequency chart
- transcript history review
- downloadable CSV case logs

### Demo Mode

- built-in scam and legitimate transcript scenarios
- progressive transcript playback for a clean 5-minute project demo

## 5. Hybrid Model Design

### A. Rule-Based Features

The rule engine extracts:

- sensitive information requests: `OTP`, `PIN`, `CVV`, `Aadhaar`, `account number`, `UPI PIN`
- urgency cues: `urgent`, `immediately`, `blocked`, `suspended`, `verify now`
- authority claims: `bank officer`, `RBI`, `customer care`, `police`, `income tax`, `cyber cell`
- reward/loss traps: `lottery`, `cashback`, `prize`, `refund`, `insurance claim`
- transaction manipulation phrases: `approve the request`, `share the code`, `click the link`, `screen share`

### B. ML Classifier

The baseline model uses:

- `TF-IDF` word and bigram features
- `Logistic Regression`
- binary labels:
  - `scam`
  - `legitimate`

### C. Final Risk Score

The final risk score is a weighted hybrid:

- `45%` ML scam probability
- `30%` keyword severity
- `15%` urgency score
- `10%` sensitive information request score
- protective guidance reduces risk when the transcript explicitly warns users not to share secrets

This produces:

- predicted class
- confidence score
- scam probability
- risk score `0-100`
- severity label `Low / Medium / High`

## 6. API Endpoints

### Required Endpoints

- `POST /transcribe`
- `POST /analyze`
- `POST /process-audio`
- `GET /cases`
- `GET /cases/{id}`
- `GET /stats`

### Additional Useful Endpoints

- `GET /cases/export`
- `GET /demo-scenarios`
- `GET /health`

## 7. Sample API Usage

### `POST /analyze`

Request:

```json
{
  "transcript": "I am calling from the bank. Your account will be blocked. Share the OTP right now.",
  "source": "demo",
  "save_case": true
}
```

Response:

```json
{
  "transcript": "I am calling from the bank. Your account will be blocked. Share the OTP right now.",
  "prediction": "Scam",
  "confidence": 0.964,
  "scam_probability": 0.964,
  "risk_score": 89,
  "severity_label": "High",
  "indicators": [
    {
      "phrase": "blocked",
      "category": "urgency",
      "severity": 10,
      "description": "Pressure tactics that push the victim to act quickly.",
      "start": 43,
      "end": 50
    },
    {
      "phrase": "OTP",
      "category": "sensitive_info",
      "severity": 14,
      "description": "Requests for OTP, PIN, CVV, Aadhaar, account number, or UPI credentials.",
      "start": 62,
      "end": 65
    }
  ],
  "detected_keywords": ["OTP", "blocked"],
  "explanation": [
    {
      "label": "ML scam probability",
      "value": 96.4,
      "detail": "Probability from the TF-IDF + Logistic Regression classifier."
    }
  ],
  "alert": true,
  "alert_message": "High scam risk detected. Do not share OTP, PIN, CVV, or bank details.",
  "warning": "Do not share OTP, PIN, CVV, UPI PIN, or bank details on suspicious calls.",
  "case_id": 5
}
```

## 8. Dataset

Synthetic labeled transcripts are included in:

- [`backend/data/scam_samples.json`](./backend/data/scam_samples.json)
- [`backend/data/legit_samples.json`](./backend/data/legit_samples.json)

Current dataset size:

- `60` scam samples
- `60` legitimate samples

The model auto-trains on first backend startup if the saved model files are missing.

## 9. Setup Instructions

### Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --reload
```

Backend runs at:

- [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Swagger docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### Frontend

```bash
npm install
npm run dev
```

Frontend runs at:

- [http://127.0.0.1:5173](http://127.0.0.1:5173)

## 10. How To Train The Model Manually

```bash
python3 backend/ml/train_model.py
```

Saved artifacts will be created in:

- `backend/ml/saved_models/scam_detector.joblib`
- `backend/ml/saved_models/tfidf_vectorizer.joblib`
- `backend/ml/saved_models/model_metadata.json`

## 11. How To Test The Project

### Option 1: Best demo path

1. Start backend and frontend.
2. Open the Live Monitoring page.
3. Choose a built-in demo scenario.
4. Click `Run demo scenario`.
5. Watch transcript, alert banner, risk meter, and explanation update in stages.
6. Open the Dashboard page to inspect the saved case.

### Option 2: Upload audio

1. Replace the placeholder files in `sample_audio/` with real spoken recordings.
2. Open the Live Monitoring page.
3. Upload a recording.
4. The backend will transcribe and analyze the file.

### Option 3: Microphone mode

1. Allow microphone access in the browser.
2. Click `Start microphone monitoring`.
3. Speak or play a simulated scam conversation.
4. Browser audio chunks will be sent to `/transcribe` and then analyzed.

## 12. Notes and Trade-Offs

- For MVP stability, the system uses chunk-based near real-time processing instead of true low-latency bidirectional streaming.
- `faster-whisper` is open source and practical, but the first model load can take extra time.
- The included `.wav` files are placeholders, not real speech samples.
- The app prioritizes explainability and demo-readiness over production-scale telephony integration.

## 13. Future Scope

- true streaming call analysis over WebSockets
- multilingual speech-to-text beyond English/Hinglish keywords
- transformer-based scam classification fine-tuning
- confidence calibration and threshold personalization
- PDF report generation
- admin authentication and case assignment workflow
- cloud telephony integration for live call interception
- speaker diarization and emotion/stress cues

## 14. Resume-Ready Highlights

- full-stack React + FastAPI application
- real-time audio chunk processing workflow
- explainable hybrid ML + NLP risk engine
- dashboard analytics with persistent case logging
- demo-friendly architecture suitable for college evaluation panels
