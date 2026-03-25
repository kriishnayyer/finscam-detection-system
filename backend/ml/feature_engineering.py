import re
from typing import Any


CATEGORY_RULES: dict[str, dict[str, Any]] = {
    "sensitive_info": {
        "severity": 14,
        "description": "Requests for OTP, PIN, CVV, Aadhaar, account number, or UPI credentials.",
        "patterns": [
            r"\botp\b",
            r"\bpin\b",
            r"\bcvv\b",
            r"\baadhaar\b",
            r"\baccount number\b",
            r"\bdebit card\b",
            r"\bcredit card\b",
            r"\bupi pin\b",
            r"\bnet banking\b",
            r"\bifsc\b",
            r"\bbank details?\b",
            r"\bcard details?\b",
        ],
    },
    "urgency": {
        "severity": 10,
        "description": "Pressure tactics that push the victim to act quickly.",
        "patterns": [
            r"\burgent\b",
            r"\bimmediately\b",
            r"\bright now\b",
            r"\bnow\b",
            r"\bblocked\b",
            r"\bsuspended\b",
            r"\bfrozen?\b",
            r"\bverify now\b",
            r"\bwithin \d+ minutes?\b",
            r"\babhi\b",
            r"\bturant\b",
        ],
    },
    "authority": {
        "severity": 8,
        "description": "Claims of authority to gain trust or compliance.",
        "patterns": [
            r"\bbank officer\b",
            r"\brbi\b",
            r"\bcustomer care\b",
            r"\bpolice\b",
            r"\bincome tax\b",
            r"\bcyber cell\b",
            r"\bbranch manager\b",
            r"\bkyc team\b",
        ],
    },
    "reward_trap": {
        "severity": 8,
        "description": "Prize, cashback, refund, or reward bait used to lure the victim.",
        "patterns": [
            r"\blottery\b",
            r"\bcashback\b",
            r"\bprize\b",
            r"\brefund\b",
            r"\binsurance claim\b",
            r"\bbonus credited\b",
            r"\breward points?\b",
        ],
    },
    "account_threat": {
        "severity": 9,
        "description": "Threats related to account freeze, KYC failure, or service closure.",
        "patterns": [
            r"\bkyc\b",
            r"\baccount freeze\b",
            r"\baccount will be blocked\b",
            r"\bsim will be blocked\b",
            r"\bwallet suspended\b",
            r"\bservice deactivate\b",
            r"\baccount suspended\b",
        ],
    },
    "payment_pressure": {
        "severity": 12,
        "description": "Attempts to force payment, money transfer, or verification transactions.",
        "patterns": [
            r"\bpay now\b",
            r"\bsend money\b",
            r"\btransfer funds\b",
            r"\bupi collect\b",
            r"\bscan the qr\b",
            r"\bverification payment\b",
            r"\bsecurity deposit\b",
            r"\bsmall refundable fee\b",
        ],
    },
    "transaction_manipulation": {
        "severity": 11,
        "description": "Phrases commonly used to manipulate transaction approval or consent.",
        "patterns": [
            r"\bapprove the request\b",
            r"\bshare the code\b",
            r"\bconfirm the transaction\b",
            r"\bclick the link\b",
            r"\bremote access\b",
            r"\bscreen share\b",
            r"\bdownload the app\b",
            r"\binstall anydesk\b",
        ],
    },
}

SAFE_CONTEXT_PATTERNS = [
    r"\bdo not share\b",
    r"\bdon t share\b",
    r"\bnever share\b",
    r"\bwill never ask\b",
    r"\bwill never request\b",
    r"\bcannot collect\b",
    r"\bcannot request\b",
    r"\bcannot see or request\b",
    r"\bno one from the bank will ever ask\b",
    r"\bofficial app\b",
    r"\bbranch visit\b",
    r"\bvisit your nearest branch\b",
    r"\bnon sensitive details\b",
    r"\bstay alert for scam calls\b",
]


def normalize_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def _normalize_for_positions(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", " ", text.lower())


def extract_safety_cues(text: str) -> list[dict[str, Any]]:
    lowered = _normalize_for_positions(text)
    cues: list[dict[str, Any]] = []
    for pattern in SAFE_CONTEXT_PATTERNS:
        for match in re.finditer(pattern, lowered, flags=re.IGNORECASE):
            cues.append(
                {
                    "phrase": text[match.start() : match.end()],
                    "start": match.start(),
                    "end": match.end(),
                }
            )
    return cues


def _has_safe_context(text: str, start: int, end: int) -> bool:
    normalized = _normalize_for_positions(text)
    window_start = max(0, start - 48)
    window_end = min(len(normalized), end + 48)
    context_window = normalized[window_start:window_end]
    return any(re.search(pattern, context_window, flags=re.IGNORECASE) for pattern in SAFE_CONTEXT_PATTERNS)


def extract_indicators(text: str) -> list[dict[str, Any]]:
    indicators: list[dict[str, Any]] = []
    lowered = text.lower()
    seen_positions: set[tuple[int, int, str]] = set()

    for category, config in CATEGORY_RULES.items():
        for pattern in config["patterns"]:
            for match in re.finditer(pattern, lowered, flags=re.IGNORECASE):
                if category in {"sensitive_info", "transaction_manipulation", "payment_pressure"} and _has_safe_context(
                    text,
                    match.start(),
                    match.end(),
                ):
                    continue
                key = (match.start(), match.end(), category)
                if key in seen_positions:
                    continue
                seen_positions.add(key)
                indicators.append(
                    {
                        "phrase": text[match.start() : match.end()],
                        "category": category,
                        "severity": config["severity"],
                        "description": config["description"],
                        "start": match.start(),
                        "end": match.end(),
                    }
                )

    indicators.sort(key=lambda item: (item["start"], -item["severity"]))
    return indicators


def compute_rule_scores(indicators: list[dict[str, Any]], safety_cues: list[dict[str, Any]]) -> dict[str, float]:
    raw_keyword_severity = min(100.0, sum(indicator["severity"] for indicator in indicators) * 1.8)
    safety_score = min(60.0, len(safety_cues) * 14.0)

    urgency_score = min(
        100.0,
        sum(14 for indicator in indicators if indicator["category"] == "urgency"),
    )
    raw_sensitive_info_score = min(
        100.0,
        sum(24 for indicator in indicators if indicator["category"] == "sensitive_info"),
    )
    coercion_score = min(
        100.0,
        sum(
            12
            for indicator in indicators
            if indicator["category"] in {"authority", "account_threat", "payment_pressure"}
        ),
    )
    keyword_severity = max(0.0, raw_keyword_severity - (safety_score * 0.85))
    sensitive_info_score = max(0.0, raw_sensitive_info_score - (safety_score * 1.2))
    return {
        "keyword_severity": round(keyword_severity, 2),
        "urgency_score": round(urgency_score, 2),
        "sensitive_info_score": round(sensitive_info_score, 2),
        "coercion_score": round(coercion_score, 2),
        "safety_score": round(safety_score, 2),
    }


def compute_risk_score(
    scam_probability: float,
    keyword_severity: float,
    urgency_score: float,
    sensitive_info_score: float,
    safety_score: float,
) -> int:
    # Weighted hybrid score:
    # 45% ML confidence captures the overall semantic tone of the conversation.
    # 30% keyword severity rewards explicit scam markers and their category severity.
    # 15% urgency score emphasizes time pressure and fear-based manipulation.
    # 10% sensitive information score boosts cases that ask for OTP/PIN/CVV/bank credentials.
    # Protective guidance reduces risk when the transcript explicitly warns the user not to share secrets.
    score = (
        (scam_probability * 100.0 * 0.45)
        + (keyword_severity * 0.30)
        + (urgency_score * 0.15)
        + (sensitive_info_score * 0.10)
        - (safety_score * 0.20)
    )
    return max(0, min(100, round(score)))


def severity_label_from_score(risk_score: int) -> str:
    if risk_score >= 70:
        return "High"
    if risk_score >= 40:
        return "Medium"
    return "Low"


def build_explanation(
    scam_probability: float,
    scores: dict[str, float],
    indicators: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    indicator_preview = ", ".join(indicator["phrase"] for indicator in indicators[:4]) or "No high-risk terms"
    return [
        {
            "label": "ML scam probability",
            "value": round(scam_probability * 100, 1),
            "detail": "Probability from the TF-IDF + Logistic Regression classifier.",
        },
        {
            "label": "Keyword severity",
            "value": scores["keyword_severity"],
            "detail": f"Explicit scam cues found in transcript: {indicator_preview}.",
        },
        {
            "label": "Urgency pressure",
            "value": scores["urgency_score"],
            "detail": "Measures pressure tactics such as urgent action, freeze threats, and deadlines.",
        },
        {
            "label": "Sensitive info request",
            "value": scores["sensitive_info_score"],
            "detail": "Elevates risk when the caller asks for credentials or verification codes.",
        },
        {
            "label": "Protective guidance",
            "value": scores["safety_score"],
            "detail": "Reduces risk when the transcript explicitly warns the user not to share secrets.",
        },
    ]
