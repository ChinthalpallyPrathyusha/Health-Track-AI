"""Flask application factory for HealthTrack AI."""

import logging
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from app.database.db import init_db
from app.routes.health_routes import health_bp
from app.routes.history_routes import history_bp
from app.routes.predict_routes import predict_bp
from app.services.history_service import HistoryService
from app.services.prediction_service import PredictionService
from ml.predict import SymptomPredictor


def create_app(config_override: dict | None = None) -> Flask:
    """Create and configure the HealthTrack AI Flask application."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )

    app = Flask(__name__)
    app.config.from_object(Config)
    if config_override:
        app.config.update(config_override)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
    )

    init_db(app.config["DATABASE_PATH"])

    predictor = SymptomPredictor(
        artifacts_dir=app.config["ML_ARTIFACTS_DIR"],
        inconclusive_threshold=app.config.get("INCONCLUSIVE_CONFIDENCE_THRESHOLD", 0.22),
    )
    app.extensions["prediction_service"] = PredictionService(predictor)
    app.extensions["history_service"] = HistoryService(app.config["DATABASE_PATH"])

    app.register_blueprint(health_bp)
    app.register_blueprint(predict_bp)
    app.register_blueprint(history_bp)

    @app.errorhandler(404)
    def handle_not_found(_err):
        return jsonify({"error": "Requested resource was not found."}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_err):
        return jsonify({"error": "HTTP method not allowed for this endpoint."}), 405

    @app.errorhandler(500)
    def handle_server_error(err):
        app.logger.exception("Unhandled internal server error: %s", err)
        return jsonify({"error": "An unexpected server error occurred."}), 500

    return app
