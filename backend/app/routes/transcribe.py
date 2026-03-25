from fastapi import APIRouter, File, Form, UploadFile

from backend.app.schemas.analysis import AnalysisRequest, ProcessAudioResponse, TranscriptionResponse
from backend.app.services.analysis_service import analysis_service
from backend.app.services.transcription_service import transcription_service


router = APIRouter(tags=["transcription"])


@router.post("/transcribe", response_model=TranscriptionResponse, summary="Transcribe audio")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str | None = Form(default=None),
    chunk_index: int | None = Form(default=None),
) -> TranscriptionResponse:
    result = transcription_service.transcribe_upload(file, language=language)
    return TranscriptionResponse(chunk_index=chunk_index, **result)


@router.post("/process-audio", response_model=ProcessAudioResponse, summary="Transcribe and analyze audio")
async def process_audio(
    file: UploadFile = File(...),
    language: str | None = Form(default=None),
    source: str = Form(default="upload"),
    save_case: bool = Form(default=True),
) -> ProcessAudioResponse:
    transcription = transcription_service.transcribe_upload(file, language=language)
    analysis = analysis_service.analyze(
        AnalysisRequest(
            transcript=transcription["transcript"],
            source=source,
            audio_filename=file.filename,
            language=transcription.get("language"),
            save_case=save_case,
        )
    )
    return ProcessAudioResponse(
        transcript=transcription["transcript"],
        transcription_engine=transcription["engine"],
        analysis=analysis,
    )

