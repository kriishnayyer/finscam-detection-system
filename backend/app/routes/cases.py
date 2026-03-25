import csv
from io import StringIO

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from backend.app.schemas.case import CaseDetailResponse, CaseSummaryResponse, StatsResponse
from backend.app.services.case_service import case_service
from backend.app.services.stats_service import stats_service


router = APIRouter(tags=["cases"])


@router.get("/cases", response_model=list[CaseSummaryResponse], summary="List stored cases")
async def list_cases(limit: int = Query(default=25, ge=1, le=100)) -> list[CaseSummaryResponse]:
    return case_service.list_cases(limit=limit)


@router.get("/cases/{case_id}", response_model=CaseDetailResponse, summary="Get one case")
async def get_case(case_id: int) -> CaseDetailResponse:
    case = case_service.get_case(case_id)
    if case is None:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case


@router.get("/cases/export", summary="Export case logs as CSV")
async def export_cases() -> StreamingResponse:
    buffer = StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        [
            "id",
            "created_at",
            "source",
            "audio_filename",
            "prediction",
            "confidence",
            "scam_probability",
            "risk_score",
            "severity_label",
            "alert",
            "transcript",
        ]
    )
    for row in case_service.export_rows():
        writer.writerow(row)

    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=voice_scam_cases.csv"},
    )


@router.get("/stats", response_model=StatsResponse, summary="Get dashboard statistics")
async def get_stats() -> StatsResponse:
    return stats_service.get_stats()

