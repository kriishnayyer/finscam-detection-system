from typing import Literal

from pydantic import BaseModel, Field


class Indicator(BaseModel):
    phrase: str
    category: str
    severity: int
    description: str
    start: int
    end: int


class ExplanationItem(BaseModel):
    label: str
    value: float
    detail: str


class AnalysisRequest(BaseModel):
    transcript: str = Field(..., min_length=1, description="Transcript text to analyze.")
    source: str = Field(default="text", description="microphone, upload, text, or demo")
    audio_filename: str | None = None
    language: str | None = None
    save_case: bool = False


class AnalysisResponse(BaseModel):
    transcript: str
    prediction: Literal["Scam", "Legitimate"]
    confidence: float
    scam_probability: float
    risk_score: int
    severity_label: Literal["Low", "Medium", "High"]
    indicators: list[Indicator]
    detected_keywords: list[str]
    explanation: list[ExplanationItem]
    alert: bool
    alert_message: str
    warning: str
    case_id: int | None = None


class TranscriptionResponse(BaseModel):
    transcript: str
    language: str | None = None
    engine: str
    chunk_index: int | None = None
    warning: str | None = None


class ProcessAudioResponse(BaseModel):
    transcript: str
    transcription_engine: str
    analysis: AnalysisResponse

