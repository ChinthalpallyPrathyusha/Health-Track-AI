"""
ML Inference Module for HealthTrack AI.

Loads the persisted RandomForest model, MultiLabelBinarizer, and label mapping
and runs probability predictions on user-selected symptoms.
"""

import json
import logging
from pathlib import Path
from typing import Optional

import joblib
import numpy as np

logger = logging.getLogger(__name__)


class ModelNotAvailableError(Exception):
    """Raised when ML model artifacts are missing or fail to load."""


class InvalidSymptomInputError(Exception):
    """Raised when symptom input cannot be processed for prediction."""


class SymptomPredictor:
    """Encapsulates artifact loading and symptom-to-condition probability prediction."""

    def __init__(self, artifacts_dir: str | Path, inconclusive_threshold: float = 0.22):
        self.artifacts_dir = Path(artifacts_dir)
        self.inconclusive_threshold = inconclusive_threshold
        self._model = None
        self._mlb = None
        self._label_mapping = None
        self._metrics = None
        self._symptom_lookup: dict[str, str] = {}

    def load_artifacts(self, force_reload: bool = False) -> None:
        """Load trained model, symptom encoder, and label mapping from disk."""
        if (
            not force_reload
            and self._model is not None
            and self._mlb is not None
            and self._label_mapping is not None
        ):
            return

        model_path = self.artifacts_dir / "model.joblib"
        encoder_path = self.artifacts_dir / "mlb_encoder.joblib"
        labels_path = self.artifacts_dir / "label_mapping.joblib"
        metrics_path = self.artifacts_dir / "model_metrics.json"

        missing = [
            p.name for p in (model_path, encoder_path, labels_path) if not p.exists()
        ]
        if missing:
            raise ModelNotAvailableError(
                f"Missing required ML artifact file(s): {', '.join(missing)}"
            )

        try:
            self._model = joblib.load(model_path)
            self._mlb = joblib.load(encoder_path)
            self._label_mapping = joblib.load(labels_path)

            if metrics_path.exists():
                with open(metrics_path, "r", encoding="utf-8") as f:
                    self._metrics = json.load(f)

            self._symptom_lookup = {
                str(sym).strip().lower(): str(sym).strip()
                for sym in self._mlb.classes_
            }
        except Exception as exc:
            self._model = None
            self._mlb = None
            self._label_mapping = None
            logger.exception("Failed to load ML artifacts from %s", self.artifacts_dir)
            raise ModelNotAvailableError("Failed to load ML model artifacts.") from exc

    def get_supported_symptoms(self) -> list[str]:
        """Return sorted list of symptoms recognized by the trained encoder."""
        self.load_artifacts()
        return sorted(self._symptom_lookup.values())

    def get_model_metrics(self) -> Optional[dict]:
        """Return training evaluation metrics if available."""
        self.load_artifacts()
        return self._metrics

    def predict(self, symptoms: list[str], top_k: int = 3) -> dict:
        """
        Predict top-k conditions using the trained model's class probabilities.

        Returns a structured dictionary containing recognized symptoms,
        unknown symptoms, ranked predictions, and inconclusive status.
        """
        self.load_artifacts()

        if not isinstance(symptoms, list) or len(symptoms) == 0:
            raise InvalidSymptomInputError("Please enter at least one symptom")

        cleaned = []
        seen = set()
        for raw in symptoms:
            if not isinstance(raw, str):
                continue
            item = raw.strip()
            if not item:
                continue
            key = item.lower()
            if key not in seen:
                seen.add(key)
                cleaned.append(item)

        if not cleaned:
            raise InvalidSymptomInputError("Please enter at least one symptom")

        recognized = []
        unknown = []
        for item in cleaned:
            canonical = self._symptom_lookup.get(item.lower())
            if canonical:
                recognized.append(canonical)
            else:
                unknown.append(item)

        if not recognized:
            return {
                "recognized_symptoms": [],
                "unknown_symptoms": unknown,
                "predictions": [],
                "inconclusive": True,
                "inconclusive_reason": (
                    "None of the entered symptoms were recognized by the model."
                ),
            }

        try:
            features = self._mlb.transform([recognized])
            probabilities = self._model.predict_proba(features)[0]
        except Exception as exc:
            logger.exception("Error during model inference")
            raise RuntimeError("Model inference failed.") from exc

        if probabilities is None or len(probabilities) == 0 or np.isnan(probabilities).any():
            raise RuntimeError("Model returned invalid probability output.")

        index_to_label = self._label_mapping["index_to_label"]
        # Model classes_ correspond to integer indices produced by LabelEncoder
        model_classes = getattr(self._model, "classes_", range(len(probabilities)))

        scored = []
        for class_idx, prob in zip(model_classes, probabilities):
            condition_name = index_to_label.get(int(class_idx), str(class_idx))
            scored.append(
                {
                    "condition": condition_name,
                    "probability": float(prob),
                    "confidence": round(float(prob) * 100.0, 1),
                }
            )

        scored.sort(key=lambda item: item["probability"], reverse=True)
        top_predictions = scored[:top_k]

        top_prob = top_predictions[0]["probability"] if top_predictions else 0.0
        inconclusive = top_prob < self.inconclusive_threshold
        inconclusive_reason = None
        if inconclusive:
            inconclusive_reason = (
                "Insufficient symptom evidence for a strong pattern match. "
                "The top model results below have low confidence and are inconclusive."
            )

        return {
            "recognized_symptoms": recognized,
            "unknown_symptoms": unknown,
            "predictions": top_predictions,
            "inconclusive": inconclusive,
            "inconclusive_reason": inconclusive_reason,
        }
