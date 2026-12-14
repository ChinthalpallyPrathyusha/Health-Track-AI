import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# Load .env from root or backend if present
load_dotenv(ROOT_DIR / ".env")
load_dotenv(BASE_DIR / ".env")


class Config:
    """Application configuration loaded from environment variables."""

    SECRET_KEY = os.getenv("SECRET_KEY", "healthtrack-dev-secret-key-change-in-prod")
    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"
    HOST = os.getenv("HOST", "127.0.0.1")
    PORT = int(os.getenv("PORT", "5000"))

    # CORS configuration - comma-separated origins
    _cors_raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    )
    CORS_ORIGINS = [origin.strip() for origin in _cors_raw.split(",") if origin.strip()]

    # SQLite Database
    _db_path = os.getenv("DATABASE_PATH", "app/database/healthtrack.db")
    DATABASE_PATH = str(
        Path(_db_path) if Path(_db_path).is_absolute() else (BASE_DIR / _db_path)
    )

    # ML Artifacts
    _artifacts_dir = os.getenv("ML_ARTIFACTS_DIR", "ml/artifacts")
    ML_ARTIFACTS_DIR = str(
        Path(_artifacts_dir)
        if Path(_artifacts_dir).is_absolute()
        else (BASE_DIR / _artifacts_dir)
    )
    DATASET_PATH = str(BASE_DIR / "data" / "symptoms_dataset.csv")

    # Built frontend static directory (for unified single-service deployment)
    FRONTEND_DIST_DIR = os.getenv(
        "FRONTEND_DIST_DIR", str(ROOT_DIR / "frontend" / "dist")
    )

    # Prediction thresholds
    INCONCLUSIVE_CONFIDENCE_THRESHOLD = float(
        os.getenv("INCONCLUSIVE_CONFIDENCE_THRESHOLD", "0.22")
    )
