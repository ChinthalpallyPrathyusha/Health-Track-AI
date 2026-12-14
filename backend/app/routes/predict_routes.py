"""Symptom prediction endpoint."""

import logging
from flask import Blueprint, current_app, jsonify, request

from app.services.prediction_service import PredictionServiceError
from ml.predict import InvalidSymptomInputError, ModelNotAvailableError

logger = logging.getLogger(__name__)

predict_bp = Blueprint("predict", __name__, url_prefix="/api")


@predict_bp.route("/predict", methods=["POST"])
def predict_conditions():
    """Analyze user-submitted symptoms and return top 3 ML predictions."""
    if not request.is_json:
        return (
            jsonify({"error": "Invalid request format. Content-Type must be application/json."}),
            400,
        )

    payload = request.get_json(silent=True)
    if payload is None:
        return (
            jsonify({"error": "Invalid request format. Malformed JSON payload."}),
            400,
        )

    prediction_service = current_app.extensions["prediction_service"]

    try:
        result = prediction_service.analyze_symptoms(payload)
        if len(result["recognized_symptoms"]) == 0:
            return (
                jsonify(
                    {
                        "error": (
                            "None of the provided symptoms were recognized. "
                            "Please select valid symptoms from the catalog."
                        ),
                        "unknown_symptoms": result["unknown_symptoms"],
                        "recognized_symptoms": [],
                    }
                ),
                422,
            )
        return jsonify(result), 200
    except InvalidSymptomInputError as exc:
        return jsonify({"error": str(exc)}), 400
    except ModelNotAvailableError:
        logger.exception("Prediction failed because ML model could not be loaded")
        return (
            jsonify({"error": "Unable to predict conditions at this time"}),
            503,
        )
    except PredictionServiceError:
        logger.exception("Prediction failed during ML execution")
        return (
            jsonify({"error": "Unable to predict conditions at this time"}),
            500,
        )
    except Exception:
        logger.exception("Unhandled error in /api/predict")
        return (
            jsonify({"error": "Unable to predict conditions at this time"}),
            500,
        )
