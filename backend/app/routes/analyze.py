from fastapi import APIRouter

from backend.app.config import DATA_DIR
from backend.app.schemas.analysis import AnalysisRequest, AnalysisResponse
from backend.app.services.analysis_service import analysis_service
from backend.app.services.case_service import case_service


router = APIRouter(tags=["analysis"])


@router.post("/analyze", response_model=AnalysisResponse, summary="Analyze transcript text")
async def analyze_text(payload: AnalysisRequest) -> AnalysisResponse:
    return analysis_service.analyze(payload)


@router.get("/demo-scenarios", summary="Fetch built-in demo conversations")
async def demo_scenarios() -> list[dict]:
    return case_service.demo_scenarios_from_files(DATA_DIR, per_class=3)

