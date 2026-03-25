from collections import Counter

from backend.app.services.case_service import case_service
from backend.app.schemas.case import ChartPoint, StatsResponse
from backend.app.utils.helpers import loads_json


class StatsService:
    def get_stats(self) -> StatsResponse:
        records = case_service.list_case_records(limit=250)
        total_conversations = len(records)
        total_scam_alerts = sum(1 for record in records if record.alert)
        average_risk_score = round(
            sum(record.risk_score for record in records) / total_conversations, 1
        ) if records else 0.0

        class_counter = Counter(record.prediction for record in records)
        severity_counter = Counter(record.severity_label for record in records)
        keyword_counter: Counter[str] = Counter()

        for record in records:
            for indicator in loads_json(record.indicators_json):
                keyword_counter[indicator["phrase"]] += 1

        scam_vs_legitimate = [
            ChartPoint(name="Scam", value=float(class_counter.get("Scam", 0))),
            ChartPoint(name="Legitimate", value=float(class_counter.get("Legitimate", 0))),
        ]
        risk_distribution = [
            ChartPoint(name="Low", value=float(severity_counter.get("Low", 0))),
            ChartPoint(name="Medium", value=float(severity_counter.get("Medium", 0))),
            ChartPoint(name="High", value=float(severity_counter.get("High", 0))),
        ]
        keyword_frequency = [
            ChartPoint(name=keyword, value=float(count))
            for keyword, count in keyword_counter.most_common(8)
        ]

        return StatsResponse(
            total_conversations=total_conversations,
            total_scam_alerts=total_scam_alerts,
            average_risk_score=average_risk_score,
            scam_vs_legitimate=scam_vs_legitimate,
            risk_distribution=risk_distribution,
            keyword_frequency=keyword_frequency,
            recent_cases=case_service.list_cases(limit=8),
        )


stats_service = StatsService()

