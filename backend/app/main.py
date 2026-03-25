from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.config import CORS_ORIGINS
from backend.app.db import initialize_database
from backend.app.routes.analyze import router as analysis_router
from backend.app.routes.cases import router as cases_router
from backend.app.routes.health import router as health_router
from backend.app.routes.transcribe import router as transcribe_router
from backend.app.services.analysis_service import analysis_service


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    analysis_service.seed_demo_cases()
    yield


app = FastAPI(
    title="Voice-Based Financial Scam Detector",
    description="Real-time voice transcript analysis for fraudulent financial scam detection.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(transcribe_router)
app.include_router(analysis_router)
app.include_router(cases_router)

