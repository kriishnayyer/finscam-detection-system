from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"
DATA_DIR = BACKEND_DIR / "data"
MODEL_DIR = BACKEND_DIR / "ml" / "saved_models"
UPLOAD_DIR = DATA_DIR / "uploads"
SAMPLE_AUDIO_DIR = ROOT_DIR / "sample_audio"
DATABASE_PATH = DATA_DIR / "voice_scam_cases.db"

FAST_WHISPER_MODEL = "tiny"
ALERT_WARNING_TEXT = "Do not share OTP, PIN, CVV, UPI PIN, or bank details on suspicious calls."

ALLOWED_AUDIO_EXTENSIONS = {
    ".wav",
    ".mp3",
    ".m4a",
    ".ogg",
    ".webm",
}

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

DATA_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
SAMPLE_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

