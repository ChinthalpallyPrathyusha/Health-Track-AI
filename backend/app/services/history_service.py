"""History service for saving, retrieving, and deleting symptom assessments."""

from datetime import datetime, timezone
from typing import Optional

from app.database.db import (
    delete_assessment_by_id,
    get_assessment_by_id,
    insert_assessment,
    list_assessments,
)


class ValidationError(Exception):
    """Raised when assessment save payload is invalid."""


class HistoryService:
    """Handles persistence of user symptom assessments."""

    def __init__(self, db_path: str):
        self.db_path = db_path

    def save_result(self, payload: dict) -> dict:
        """Validate and store a prediction assessment in SQLite."""
        if not isinstance(payload, dict):
            raise ValidationError("Invalid request format. Expected JSON object.")

        selected_symptoms = payload.get("selected_symptoms")
        predictions = payload.get("predictions")
        notes = payload.get("notes", "")
        inconclusive = bool(payload.get("inconclusive", False))

        if (
            not isinstance(selected_symptoms, list)
            or len(selected_symptoms) == 0
            or not all(isinstance(s, str) and s.strip() for s in selected_symptoms)
        ):
            raise ValidationError("Please enter at least one symptom")

        if not isinstance(predictions, list) or len(predictions) == 0:
            raise ValidationError("At least one prediction result is required to save.")

        sanitized_predictions = []
        for pred in predictions:
            if not isinstance(pred, dict):
                raise ValidationError("Each prediction entry must be an object.")
            condition = pred.get("condition")
            confidence = pred.get("confidence")
            if not isinstance(condition, str) or not condition.strip():
                raise ValidationError("Each prediction must include a condition name.")
            try:
                conf_val = float(confidence)
            except (TypeError, ValueError) as exc:
                raise ValidationError(
                    "Each prediction must include a numeric confidence score."
                ) from exc

            sanitized_predictions.append(
                {
                    "rank": pred.get("rank"),
                    "rank_label": pred.get("rank_label", ""),
                    "condition": condition.strip(),
                    "confidence": round(conf_val, 1),
                    "description": pred.get("description", ""),
                    "associated_symptoms": pred.get("associated_symptoms", []),
                    "general_guidance": pred.get("general_guidance", ""),
                }
            )

        if notes is None:
            notes = ""
        if not isinstance(notes, str):
            raise ValidationError("Notes must be a text string.")

        created_at = payload.get("analyzed_at")
        if not isinstance(created_at, str) or not created_at.strip():
            created_at = datetime.now(timezone.utc).isoformat()

        cleaned_symptoms = [s.strip() for s in selected_symptoms]
        return insert_assessment(
            db_path=self.db_path,
            selected_symptoms=cleaned_symptoms,
            predictions=sanitized_predictions,
            notes=notes.strip()[:1000],
            inconclusive=inconclusive,
            created_at=created_at,
        )

    def get_all(self) -> list[dict]:
        """Return all saved assessments."""
        return list_assessments(self.db_path)

    def get_one(self, assessment_id: int) -> Optional[dict]:
        """Return a single saved assessment by ID."""
        return get_assessment_by_id(self.db_path, assessment_id)

    def delete_one(self, assessment_id: int) -> bool:
        """Delete a saved assessment by ID."""
        return delete_assessment_by_id(self.db_path, assessment_id)
