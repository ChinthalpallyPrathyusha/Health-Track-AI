"""
SQLite Database Layer for HealthTrack AI.

Uses parameterized SQL queries for all database operations.
"""

import json
import sqlite3
from pathlib import Path
from typing import Optional


class DatabaseError(Exception):
    """Raised when a SQLite operation fails."""


def get_connection(db_path: str) -> sqlite3.Connection:
    """Create a SQLite connection with Row factory enabled."""
    try:
        path = Path(db_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(path))
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as exc:
        raise DatabaseError("Unable to connect to database.") from exc


def init_db(db_path: str) -> None:
    """Initialize database tables if they do not exist."""
    conn = None
    try:
        conn = get_connection(db_path)
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS assessments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                selected_symptoms TEXT NOT NULL,
                predictions TEXT NOT NULL,
                top_condition TEXT NOT NULL,
                top_confidence REAL NOT NULL,
                notes TEXT DEFAULT '',
                inconclusive INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    except sqlite3.Error as exc:
        raise DatabaseError("Failed to initialize database schema.") from exc
    finally:
        if conn is not None:
            conn.close()


def _row_to_dict(row: sqlite3.Row) -> dict:
    """Convert a database Row into a JSON-serializable dictionary."""
    return {
        "id": row["id"],
        "selected_symptoms": json.loads(row["selected_symptoms"]),
        "predictions": json.loads(row["predictions"]),
        "top_condition": row["top_condition"],
        "top_confidence": row["top_confidence"],
        "notes": row["notes"] or "",
        "inconclusive": bool(row["inconclusive"]),
        "created_at": row["created_at"],
    }


def insert_assessment(
    db_path: str,
    selected_symptoms: list[str],
    predictions: list[dict],
    notes: str,
    inconclusive: bool,
    created_at: str,
) -> dict:
    """Insert a new saved assessment and return the created record."""
    conn = None
    try:
        top_condition = predictions[0]["condition"] if predictions else "Unknown"
        top_confidence = float(predictions[0]["confidence"]) if predictions else 0.0

        conn = get_connection(db_path)
        cursor = conn.execute(
            """
            INSERT INTO assessments (
                selected_symptoms,
                predictions,
                top_condition,
                top_confidence,
                notes,
                inconclusive,
                created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                json.dumps(selected_symptoms),
                json.dumps(predictions),
                top_condition,
                top_confidence,
                notes,
                1 if inconclusive else 0,
                created_at,
            ),
        )
        conn.commit()
        new_id = cursor.lastrowid
        row = conn.execute(
            "SELECT * FROM assessments WHERE id = ?", (new_id,)
        ).fetchone()
        return _row_to_dict(row)
    except sqlite3.Error as exc:
        raise DatabaseError("Failed to save assessment result.") from exc
    finally:
        if conn is not None:
            conn.close()


def list_assessments(db_path: str) -> list[dict]:
    """Retrieve all saved assessments ordered from newest to oldest."""
    conn = None
    try:
        conn = get_connection(db_path)
        rows = conn.execute(
            "SELECT * FROM assessments ORDER BY id DESC"
        ).fetchall()
        return [_row_to_dict(row) for row in rows]
    except sqlite3.Error as exc:
        raise DatabaseError("Failed to retrieve assessment history.") from exc
    finally:
        if conn is not None:
            conn.close()


def get_assessment_by_id(db_path: str, assessment_id: int) -> Optional[dict]:
    """Retrieve a single assessment by ID, or None if not found."""
    conn = None
    try:
        conn = get_connection(db_path)
        row = conn.execute(
            "SELECT * FROM assessments WHERE id = ?", (assessment_id,)
        ).fetchone()
        return _row_to_dict(row) if row is not None else None
    except sqlite3.Error as exc:
        raise DatabaseError("Failed to retrieve assessment.") from exc
    finally:
        if conn is not None:
            conn.close()


def delete_assessment_by_id(db_path: str, assessment_id: int) -> bool:
    """Delete an assessment by ID. Returns True if a row was deleted."""
    conn = None
    try:
        conn = get_connection(db_path)
        cursor = conn.execute(
            "DELETE FROM assessments WHERE id = ?", (assessment_id,)
        )
        conn.commit()
        return cursor.rowcount > 0
    except sqlite3.Error as exc:
        raise DatabaseError("Failed to delete assessment.") from exc
    finally:
        if conn is not None:
            conn.close()
