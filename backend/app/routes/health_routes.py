"""Health check, supported symptoms, and model metadata endpoints."""

import logging
from flask import Blueprint, current_app, jsonify

from ml.predict import ModelNotAvailableError

logger = logging.getLogger(__name__)

health_bp = Blueprint("health", __name__, url_prefix="/api")


@health_bp.route("/health", methods=["GET"])
def health_check():
    """Return backend availability and ML model readiness."""
    predictor = current_app.extensions["prediction_service"].predictor
    model_ready = True
    try:
        predictor.load_artifacts()
    except ModelNotAvailableError as exc:
        logger.warning("Health check detected unavailable ML model: %s", exc)
        model_ready = False

    return (
        jsonify(
            {
                "status": "ok",
                "service": "HealthTrack AI API",
                "model_ready": model_ready,
            }
        ),
        200,
    )


@health_bp.route("/symptoms", methods=["GET"])
def get_symptoms():
    """Return the list of symptoms supported by the trained ML model."""
    prediction_service = current_app.extensions["prediction_service"]
    try:
        symptoms = prediction_service.get_supported_symptoms()
        return jsonify({"symptoms": symptoms, "count": len(symptoms)}), 200
    except ModelNotAvailableError:
        logger.exception("Cannot load supported symptoms because model artifacts are unavailable")
        return (
            jsonify({"error": "Symptom catalog is currently unavailable."}),
            503,
        )
    except Exception:
        logger.exception("Unexpected error fetching supported symptoms")
        return jsonify({"error": "Failed to load symptom catalog."}), 500


@health_bp.route("/model-info", methods=["GET"])
def get_model_info():
    """Return non-sensitive training metrics and dataset summary."""
    prediction_service = current_app.extensions["prediction_service"]
    try:
        metrics = prediction_service.get_model_summary()
        if not metrics:
            return jsonify({"error": "Model metadata not available."}), 404
        return jsonify(metrics), 200
    except ModelNotAvailableError:
        logger.exception("Model metadata unavailable because artifacts could not be loaded")
        return jsonify({"error": "Model metadata is currently unavailable."}), 503
    except Exception:
        logger.exception("Unexpected error fetching model info")
        return jsonify({"error": "Failed to load model metadata."}), 500
