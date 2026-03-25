from fastapi import HTTPException

from backend.app.config import ALERT_WARNING_TEXT, DATA_DIR
from backend.app.schemas.analysis import AnalysisRequest, AnalysisResponse, ExplanationItem, Indicator
from backend.app.services.case_service import case_service
from backend.ml.inference import ScamDetector


class AnalysisService:
    def __init__(self) -> None:
        self.detector = ScamDetector()

    def analyze(self, payload: AnalysisRequest) -> AnalysisResponse:
        transcript = payload.transcript.strip()
        if not transcript:
            raise HTTPException(status_code=400, detail="Transcript cannot be empty.")

        result = self.detector.predict(transcript)
        response = AnalysisResponse(
            transcript=transcript,
            prediction=result["prediction"],
            confidence=result["confidence"],
            scam_probability=result["scam_probability"],
            risk_score=result["risk_score"],
            severity_label=result["severity_label"],
            indicators=[Indicator(**indicator) for indicator in result["indicators"]],
            detected_keywords=result["detected_keywords"],
            explanation=[ExplanationItem(**item) for item in result["explanation"]],
            alert=result["alert"],
            alert_message=result["alert_message"],
            warning=ALERT_WARNING_TEXT,
        )

        if payload.save_case:
            response.case_id = case_service.create_case(
                analysis=response,
                source=payload.source,
                transcript=transcript,
                audio_filename=payload.audio_filename,
                language=payload.language,
            )

        return response

    def seed_demo_cases(self) -> None:
        if case_service.count_cases() > 0:
            return

        for scenario in case_service.demo_scenarios_from_files(DATA_DIR):
            result = self.analyze(
                AnalysisRequest(
                    transcript=scenario["transcript"],
                    source="demo",
                    language=scenario.get("language"),
                    save_case=True,
                )
            )
            if result.case_id is None:
                continue


analysis_service = AnalysisService()

