"""Flask application factory for HealthTrack AI."""

import logging
from pathlib import Path
from flask import Flask, jsonify, send_from_directory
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

    app = Flask(__name__, static_folder=None)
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

    dist_dir = Path(app.config.get("FRONTEND_DIST_DIR", ""))

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path: str):
        """Serve the built React frontend when frontend/dist exists."""
        if path == "api" or path.startswith("api/"):
            return jsonify({"error": "Requested resource was not found."}), 404

        if dist_dir.is_dir():
            target = (dist_dir / path).resolve() if path else None
            # Ensure resolved file stays inside dist_dir
            if (
                target is not None
                and target.is_file()
                and dist_dir.resolve() in target.parents
            ):
                return send_from_directory(str(dist_dir), path)

            index_file = dist_dir / "index.html"
            if index_file.is_file():
                return send_from_directory(str(dist_dir), "index.html")

        return jsonify({"error": "Requested resource was not found."}), 404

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
