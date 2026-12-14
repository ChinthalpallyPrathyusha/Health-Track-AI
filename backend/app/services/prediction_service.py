"""Prediction service coordinating validation, ML inference, and educational enrichment."""

import logging
from datetime import datetime, timezone

from app.models.condition_info import get_condition_metadata
from ml.predict import (
    InvalidSymptomInputError,
    ModelNotAvailableError,
    SymptomPredictor,
)

logger = logging.getLogger(__name__)

RANK_LABELS = ["Top Match", "Second Match", "Third Match"]


class PredictionServiceError(Exception):
    """Raised when prediction fails unexpectedly."""


class PredictionService:
    """Service wrapper around SymptomPredictor."""

    def __init__(self, predictor: SymptomPredictor):
        self.predictor = predictor

    def get_supported_symptoms(self) -> list[str]:
        """Return supported symptom names from the loaded ML encoder."""
        return self.predictor.get_supported_symptoms()

    def get_model_summary(self) -> dict | None:
        """Return training metrics metadata if available."""
        return self.predictor.get_model_metrics()

    def analyze_symptoms(self, payload: dict) -> dict:
        """
        Validate request payload, run ML prediction, and enrich top 3 matches
        with educational descriptions and associated symptoms.
        """
        if not isinstance(payload, dict):
            raise InvalidSymptomInputError("Invalid request format. Expected JSON object.")

        if "symptoms" not in payload:
            raise InvalidSymptomInputError("Please enter at least one symptom")

        raw_symptoms = payload.get("symptoms")
        if not isinstance(raw_symptoms, list) or len(raw_symptoms) == 0:
            raise InvalidSymptomInputError("Please enter at least one symptom")

        notes = payload.get("notes", "")
        if notes is None:
            notes = ""
        if not isinstance(notes, str):
            raise InvalidSymptomInputError("Notes must be a text string.")
        notes = notes.strip()[:1000]

        try:
            ml_result = self.predictor.predict(raw_symptoms, top_k=3)
        except (InvalidSymptomInputError, ModelNotAvailableError):
            raise
        except Exception as exc:
            logger.exception("Unexpected error during symptom prediction")
            raise PredictionServiceError(
                "Unable to predict conditions at this time"
            ) from exc

        enriched_predictions = []
        for idx, pred in enumerate(ml_result["predictions"]):
            meta = get_condition_metadata(pred["condition"])
            rank_label = RANK_LABELS[idx] if idx < len(RANK_LABELS) else f"Match #{idx + 1}"
            enriched_predictions.append(
                {
                    "rank": idx + 1,
                    "rank_label": rank_label,
                    "condition": pred["condition"],
                    "confidence": pred["confidence"],
                    "probability": round(pred["probability"], 4),
                    "description": meta["description"],
                    "associated_symptoms": meta["associated_symptoms"],
                    "general_guidance": meta["general_guidance"],
                }
            )

        return {
            "recognized_symptoms": ml_result["recognized_symptoms"],
            "unknown_symptoms": ml_result["unknown_symptoms"],
            "predictions": enriched_predictions,
            "inconclusive": ml_result["inconclusive"],
            "inconclusive_reason": ml_result["inconclusive_reason"],
            "notes": notes,
            "analyzed_at": datetime.now(timezone.utc).isoformat(),
            "disclaimer": (
                "Educational demonstration only using synthetic training data. "
                "Confidence scores reflect model output, not a medical diagnosis."
            ),
        }
