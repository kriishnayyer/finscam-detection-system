import json
from pathlib import Path

if __package__ in {None, ""}:
    import sys

    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.app.config import DATA_DIR, MODEL_DIR
from backend.app.utils.helpers import load_json_file, utc_now_iso
from backend.ml.feature_engineering import normalize_text


def load_training_records(data_dir: Path | None = None) -> list[dict]:
    base_dir = data_dir or DATA_DIR
    records: list[dict] = []
    for filename, label in (
        ("scam_samples.json", "scam"),
        ("legit_samples.json", "legitimate"),
    ):
        for sample in load_json_file(base_dir / filename):
            records.append(
                {
                    "id": sample["id"],
                    "transcript": sample["transcript"],
                    "label": label,
                }
            )
    return records


def train_and_save_model(
    data_dir: Path | None = None,
    save_dir: Path | None = None,
) -> dict:
    try:
        import joblib
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.linear_model import LogisticRegression
        from sklearn.metrics import accuracy_score, f1_score
        from sklearn.model_selection import train_test_split
    except ImportError as exc:
        raise RuntimeError(
            "scikit-learn and joblib are required to train the ML model. "
            "Install dependencies from requirements.txt first."
        ) from exc

    records = load_training_records(data_dir=data_dir)
    if len(records) < 20:
        raise RuntimeError("Training dataset is too small. Add scam and legitimate samples first.")

    texts = [normalize_text(record["transcript"]) for record in records]
    labels = [1 if record["label"] == "scam" else 0 for record in records]

    X_train, X_test, y_train, y_test = train_test_split(
        texts,
        labels,
        test_size=0.2,
        random_state=42,
        stratify=labels,
    )

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=4000,
        min_df=1,
        strip_accents="unicode",
        sublinear_tf=True,
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    classifier = LogisticRegression(
        max_iter=2000,
        class_weight="balanced",
        solver="liblinear",
    )
    classifier.fit(X_train_vec, y_train)

    predictions = classifier.predict(X_test_vec)
    metrics = {
        "accuracy": round(float(accuracy_score(y_test, predictions)), 4),
        "f1_score": round(float(f1_score(y_test, predictions)), 4),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "samples": len(records),
        "created_at": utc_now_iso(),
    }

    output_dir = save_dir or MODEL_DIR
    output_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(classifier, output_dir / "scam_detector.joblib")
    joblib.dump(vectorizer, output_dir / "tfidf_vectorizer.joblib")
    (output_dir / "model_metadata.json").write_text(
        json.dumps(metrics, indent=2),
        encoding="utf-8",
    )
    return metrics


if __name__ == "__main__":
    try:
        metrics = train_and_save_model()
        print(json.dumps(metrics, indent=2))
    except RuntimeError as exc:
        print(str(exc))
