import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_json_file(path: Path) -> Any:
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


def dumps_json(payload: Any) -> str:
    return json.dumps(payload, ensure_ascii=False)


def loads_json(payload: str) -> Any:
    return json.loads(payload) if payload else []

