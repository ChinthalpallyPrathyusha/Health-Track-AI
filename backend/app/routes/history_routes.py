"""Assessment history endpoints for saving, listing, viewing, and deleting results."""

import logging
from flask import Blueprint, current_app, jsonify, request

from app.database.db import DatabaseError
from app.services.history_service import ValidationError

logger = logging.getLogger(__name__)

history_bp = Blueprint("history", __name__, url_prefix="/api")


@history_bp.route("/save-result", methods=["POST"])
def save_result():
    """Save a symptom prediction result to SQLite."""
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

    history_service = current_app.extensions["history_service"]
    try:
        saved = history_service.save_result(payload)
        return jsonify({"message": "Assessment saved successfully.", "assessment": saved}), 201
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400
    except DatabaseError:
        logger.exception("Database error while saving assessment")
        return jsonify({"error": "Failed to save assessment to database."}), 500
    except Exception:
        logger.exception("Unexpected error in /api/save-result")
        return jsonify({"error": "Failed to save assessment."}), 500


@history_bp.route("/history", methods=["GET"])
def get_history():
    """Retrieve all saved assessments ordered newest first."""
    history_service = current_app.extensions["history_service"]
    try:
        records = history_service.get_all()
        return jsonify({"assessments": records, "total": len(records)}), 200
    except DatabaseError:
        logger.exception("Database error while fetching history")
        return jsonify({"error": "Failed to retrieve assessment history."}), 500
    except Exception:
        logger.exception("Unexpected error in /api/history")
        return jsonify({"error": "Failed to retrieve assessment history."}), 500


@history_bp.route("/history/<int:assessment_id>", methods=["GET"])
def get_history_item(assessment_id: int):
    """Retrieve a single saved assessment by ID."""
    history_service = current_app.extensions["history_service"]
    try:
        record = history_service.get_one(assessment_id)
        if record is None:
            return jsonify({"error": "Assessment not found."}), 404
        return jsonify({"assessment": record}), 200
    except DatabaseError:
        logger.exception("Database error while fetching assessment %s", assessment_id)
        return jsonify({"error": "Failed to retrieve assessment."}), 500
    except Exception:
        logger.exception("Unexpected error fetching assessment %s", assessment_id)
        return jsonify({"error": "Failed to retrieve assessment."}), 500


@history_bp.route("/history/<int:assessment_id>", methods=["DELETE"])
def delete_history_item(assessment_id: int):
    """Delete a saved assessment by ID."""
    history_service = current_app.extensions["history_service"]
    try:
        deleted = history_service.delete_one(assessment_id)
        if not deleted:
            return jsonify({"error": "Assessment not found."}), 404
        return jsonify({"message": "Assessment deleted successfully.", "id": assessment_id}), 200
    except DatabaseError:
        logger.exception("Database error while deleting assessment %s", assessment_id)
        return jsonify({"error": "Failed to delete assessment."}), 500
    except Exception:
        logger.exception("Unexpected error deleting assessment %s", assessment_id)
        return jsonify({"error": "Failed to delete assessment."}), 500
