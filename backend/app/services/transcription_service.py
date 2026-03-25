from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import HTTPException, UploadFile

from backend.app.config import ALLOWED_AUDIO_EXTENSIONS, FAST_WHISPER_MODEL, UPLOAD_DIR

try:
    from faster_whisper import WhisperModel
except Exception:  # pragma: no cover - import fallback depends on local env
    WhisperModel = None


class TranscriptionService:
    def __init__(self) -> None:
        self._model = None

    def transcribe_upload(self, upload: UploadFile, language: str | None = None) -> dict:
        suffix = Path(upload.filename or "audio.wav").suffix.lower()
        if suffix and suffix not in ALLOWED_AUDIO_EXTENSIONS:
            raise HTTPException(status_code=400, detail="Unsupported audio format.")

        temp_path = self._save_temp_file(upload, suffix or ".wav")
        try:
            return self.transcribe_file(temp_path, language=language)
        finally:
            temp_path.unlink(missing_ok=True)

    def transcribe_file(self, file_path: Path, language: str | None = None) -> dict:
        if WhisperModel is None:
            raise HTTPException(
                status_code=503,
                detail=(
                    "Speech-to-text engine is unavailable. Install requirements and ensure "
                    "faster-whisper can download the selected model."
                ),
            )

        model = self._load_model()
        try:
            segments, info = model.transcribe(
                str(file_path),
                beam_size=1,
                language=language or None,
                condition_on_previous_text=False,
                vad_filter=True,
            )
        except Exception as exc:  # pragma: no cover - depends on local audio runtime
            raise HTTPException(
                status_code=500,
                detail=f"Failed to transcribe audio: {exc}",
            ) from exc

        transcript = " ".join(segment.text.strip() for segment in segments if segment.text).strip()
        if not transcript:
            transcript = "No clear speech detected in the provided audio."

        return {
            "transcript": transcript,
            "language": getattr(info, "language", language),
            "engine": f"faster-whisper:{FAST_WHISPER_MODEL}",
            "warning": None,
        }

    def _load_model(self):
        if self._model is None:
            self._model = WhisperModel(FAST_WHISPER_MODEL, device="cpu", compute_type="int8")
        return self._model

    def _save_temp_file(self, upload: UploadFile, suffix: str) -> Path:
        with NamedTemporaryFile(delete=False, suffix=suffix, dir=UPLOAD_DIR) as temp_file:
            temp_file.write(upload.file.read())
            return Path(temp_file.name)


transcription_service = TranscriptionService()

