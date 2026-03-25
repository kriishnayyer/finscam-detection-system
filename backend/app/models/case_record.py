from dataclasses import dataclass
from typing import Any


@dataclass
class CaseRecord:
    id: int
    source: str
    audio_filename: str | None
    transcript: str
    transcript_preview: str
    prediction: str
    scam_probability: float
    confidence: float
    risk_score: int
    severity_label: str
    alert: bool
    indicators_json: str
    explanation_json: str
    language: str | None
    created_at: str

    @classmethod
    def from_row(cls, row: Any) -> "CaseRecord":
        return cls(
            id=row["id"],
            source=row["source"],
            audio_filename=row["audio_filename"],
            transcript=row["transcript"],
            transcript_preview=row["transcript_preview"],
            prediction=row["prediction"],
            scam_probability=row["scam_probability"],
            confidence=row["confidence"],
            risk_score=row["risk_score"],
            severity_label=row["severity_label"],
            alert=bool(row["alert"]),
            indicators_json=row["indicators_json"],
            explanation_json=row["explanation_json"],
            language=row["language"],
            created_at=row["created_at"],
        )

