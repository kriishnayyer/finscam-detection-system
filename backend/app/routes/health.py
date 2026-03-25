from fastapi import APIRouter


router = APIRouter(tags=["health"])


@router.get("/", summary="API overview")
async def root() -> dict:
    return {
        "project": "Voice-Based Financial Scam Detector",
        "status": "ok",
        "version": "1.0.0",
    }


@router.get("/health", summary="Health check")
async def health() -> dict:
    return {"status": "healthy"}

