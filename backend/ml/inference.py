import json
from pathlib import Path

from backend.app.config import DATA_DIR, MODEL_DIR
from backend.ml.feature_engineering import (
    build_explanation,
    compute_risk_score,
    compute_rule_scores,
    extract_indicators,
    extract_safety_cues,
    normalize_text,
    severity_label_from_score,
)
from backend.ml.train_model import train_and_save_model

try:
    import joblib
except Exception:  # pragma: no cover - dependency availability varies locally
    joblib = None


class ScamDetector:
    def __init__(self, model_dir: Path | None = None) -> None:
        self.model_dir = model_dir or MODEL_DIR
        self.model_path = self.model_dir / "scam_detector.joblib"
        self.vectorizer_path = self.model_dir / "tfidf_vectorizer.joblib"
        self.metadata_path = self.model_dir / "model_metadata.json"
        self.model = None
        self.vectorizer = None
        self.metadata = {}
        self._load_or_train()

    def predict(self, text: str) -> dict:
        normalized_text = normalize_text(text)
        indicators = extract_indicators(text)
        safety_cues = extract_safety_cues(text)
        scores = compute_rule_scores(indicators, safety_cues)
        scam_probability = self._predict_scam_probability(normalized_text, scores)
        risk_score = compute_risk_score(
            scam_probability=scam_probability,
            keyword_severity=scores["keyword_severity"],
            urgency_score=scores["urgency_score"],
            sensitive_info_score=scores["sensitive_info_score"],
            safety_score=scores["safety_score"],
        )

        is_scam = (
            scam_probability >= 0.52
            or risk_score >= 58
            or (
                scores["sensitive_info_score"] >= 24
                and (scores["urgency_score"] >= 14 or scores["coercion_score"] >= 12)
            )
        )
        prediction = "Scam" if is_scam else "Legitimate"
        confidence = round(max(scam_probability, 1.0 - scam_probability), 3)
        severity_label = severity_label_from_score(risk_score)

        return {
            "prediction": prediction,
            "confidence": confidence,
            "scam_probability": round(scam_probability, 3),
            "risk_score": risk_score,
            "severity_label": severity_label,
            "indicators": indicators,
            "detected_keywords": sorted({indicator["phrase"] for indicator in indicators}),
            "explanation": build_explanation(scam_probability, scores, indicators),
            "alert": prediction == "Scam" or risk_score >= 60,
            "alert_message": (
                "High scam risk detected. Do not share OTP, PIN, CVV, or bank details."
                if prediction == "Scam" or risk_score >= 60
                else "No immediate high-risk scam pattern detected."
            ),
        }

    def _load_or_train(self) -> None:
        if joblib is None:
            self.metadata = {"fallback": "rule-based-only", "reason": "joblib-unavailable"}
            return

        try:
            if not self.model_path.exists() or not self.vectorizer_path.exists():
                train_and_save_model(data_dir=DATA_DIR, save_dir=self.model_dir)

            self.model = joblib.load(self.model_path)
            self.vectorizer = joblib.load(self.vectorizer_path)
            if self.metadata_path.exists():
                self.metadata = json.loads(self.metadata_path.read_text(encoding="utf-8"))
        except Exception:
            self.model = None
            self.vectorizer = None
            self.metadata = {"fallback": "rule-based-only", "reason": "ml-model-unavailable"}

    def _predict_scam_probability(self, normalized_text: str, scores: dict[str, float]) -> float:
        if self.model is not None and self.vectorizer is not None:
            vector = self.vectorizer.transform([normalized_text])
            return float(self.model.predict_proba(vector)[0][1])

        heuristic_probability = (
            0.14
            + (scores["keyword_severity"] / 140.0)
            + (scores["urgency_score"] / 260.0)
            + (scores["sensitive_info_score"] / 220.0)
            - (scores["safety_score"] / 260.0)
        )
        return max(0.02, min(0.98, heuristic_probability))
