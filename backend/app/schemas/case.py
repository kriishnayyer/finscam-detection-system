from pydantic import BaseModel

from backend.app.schemas.analysis import ExplanationItem, Indicator


class CaseSummaryResponse(BaseModel):
    id: int
    source: str
    audio_filename: str | None = None
    transcript_preview: str
    prediction: str
    scam_probability: float
    confidence: float
    risk_score: int
    severity_label: str
    alert: bool
    created_at: str
    indicators: list[Indicator]


class CaseDetailResponse(CaseSummaryResponse):
    transcript: str
    explanation: list[ExplanationItem]
    language: str | None = None


class ChartPoint(BaseModel):
    name: str
    value: float


class StatsResponse(BaseModel):
    total_conversations: int
    total_scam_alerts: int
    average_risk_score: float
    scam_vs_legitimate: list[ChartPoint]
    risk_distribution: list[ChartPoint]
    keyword_frequency: list[ChartPoint]
    recent_cases: list[CaseSummaryResponse]

