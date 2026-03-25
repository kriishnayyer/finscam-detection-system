import re


def collapse_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def transcript_preview(text: str, limit: int = 160) -> str:
    clean = collapse_whitespace(text)
    if len(clean) <= limit:
        return clean
    return f"{clean[: limit - 3].rstrip()}..."

