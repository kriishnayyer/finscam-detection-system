from pathlib import Path
from typing import Iterable

from backend.app.db import get_connection
from backend.app.models.case_record import CaseRecord
from backend.app.schemas.analysis import AnalysisResponse
from backend.app.schemas.case import CaseDetailResponse, CaseSummaryResponse
from backend.app.utils.helpers import dumps_json, loads_json, utc_now_iso
from backend.app.utils.text import transcript_preview


class CaseService:
    def create_case(
        self,
        analysis: AnalysisResponse,
        source: str,
        transcript: str,
        audio_filename: str | None = None,
        language: str | None = None,
    ) -> int:
        with get_connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO cases (
                    source,
                    audio_filename,
                    transcript,
                    transcript_preview,
                    prediction,
                    scam_probability,
                    confidence,
                    risk_score,
                    severity_label,
                    alert,
                    indicators_json,
                    explanation_json,
                    language,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    source,
                    audio_filename,
                    transcript,
                    transcript_preview(transcript),
                    analysis.prediction,
                    analysis.scam_probability,
                    analysis.confidence,
                    analysis.risk_score,
                    analysis.severity_label,
                    int(analysis.alert),
                    dumps_json([indicator.model_dump() for indicator in analysis.indicators]),
                    dumps_json([item.model_dump() for item in analysis.explanation]),
                    language,
                    utc_now_iso(),
                ),
            )
            return int(cursor.lastrowid)

    def count_cases(self) -> int:
        with get_connection() as connection:
            row = connection.execute("SELECT COUNT(*) AS count FROM cases").fetchone()
            return int(row["count"])

    def list_case_records(self, limit: int = 25) -> list[CaseRecord]:
        with get_connection() as connection:
            rows = connection.execute(
                "SELECT * FROM cases ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [CaseRecord.from_row(row) for row in rows]

    def get_case_record(self, case_id: int) -> CaseRecord | None:
        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM cases WHERE id = ?",
                (case_id,),
            ).fetchone()
        return CaseRecord.from_row(row) if row else None

    def list_cases(self, limit: int = 25) -> list[CaseSummaryResponse]:
        return [self._to_summary(case) for case in self.list_case_records(limit=limit)]

    def get_case(self, case_id: int) -> CaseDetailResponse | None:
        case = self.get_case_record(case_id)
        if case is None:
            return None

        indicators = loads_json(case.indicators_json)
        explanation = loads_json(case.explanation_json)

        return CaseDetailResponse(
            id=case.id,
            source=case.source,
            audio_filename=case.audio_filename,
            transcript_preview=case.transcript_preview,
            prediction=case.prediction,
            scam_probability=case.scam_probability,
            confidence=case.confidence,
            risk_score=case.risk_score,
            severity_label=case.severity_label,
            alert=case.alert,
            created_at=case.created_at,
            indicators=indicators,
            transcript=case.transcript,
            explanation=explanation,
            language=case.language,
        )

    def export_rows(self) -> Iterable[tuple]:
        with get_connection() as connection:
            rows = connection.execute(
                """
                SELECT id, created_at, source, audio_filename, prediction,
                       confidence, scam_probability, risk_score, severity_label, alert, transcript
                FROM cases
                ORDER BY created_at DESC
                """
            ).fetchall()
        for row in rows:
            yield tuple(row)

    def demo_scenarios_from_files(self, data_dir: Path, per_class: int = 2) -> list[dict]:
        scenarios: list[dict] = []
        for filename, label in (
            ("scam_samples.json", "Scam"),
            ("legit_samples.json", "Legitimate"),
        ):
            path = data_dir / filename
            if not path.exists():
                continue
            from backend.app.utils.helpers import load_json_file

            samples = load_json_file(path)[:per_class]
            for sample in samples:
                scenarios.append(
                    {
                        "id": sample["id"],
                        "title": sample["scenario"].replace("_", " ").title(),
                        "label": label,
                        "transcript": sample["transcript"],
                        "language": sample.get("language", "en"),
                    }
                )
        return scenarios

    def _to_summary(self, case: CaseRecord) -> CaseSummaryResponse:
        return CaseSummaryResponse(
            id=case.id,
            source=case.source,
            audio_filename=case.audio_filename,
            transcript_preview=case.transcript_preview,
            prediction=case.prediction,
            scam_probability=case.scam_probability,
            confidence=case.confidence,
            risk_score=case.risk_score,
            severity_label=case.severity_label,
            alert=case.alert,
            created_at=case.created_at,
            indicators=loads_json(case.indicators_json),
        )


case_service = CaseService()

