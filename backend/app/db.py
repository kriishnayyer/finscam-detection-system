import sqlite3
from contextlib import contextmanager
from typing import Iterator

from backend.app.config import DATABASE_PATH


def initialize_database() -> None:
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source TEXT NOT NULL,
                audio_filename TEXT,
                transcript TEXT NOT NULL,
                transcript_preview TEXT NOT NULL,
                prediction TEXT NOT NULL,
                scam_probability REAL NOT NULL,
                confidence REAL NOT NULL,
                risk_score INTEGER NOT NULL,
                severity_label TEXT NOT NULL,
                alert INTEGER NOT NULL,
                indicators_json TEXT NOT NULL,
                explanation_json TEXT NOT NULL,
                language TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.commit()


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()

