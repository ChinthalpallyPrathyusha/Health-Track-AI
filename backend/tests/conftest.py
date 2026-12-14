"""Pytest fixtures for HealthTrack AI backend tests."""

import sys
from pathlib import Path
import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app


@pytest.fixture()
def app(tmp_path):
    """Create a Flask app configured with an isolated temporary SQLite DB."""
    db_file = tmp_path / "test_healthtrack.db"
    artifacts_dir = BACKEND_DIR / "ml" / "artifacts"

    test_app = create_app(
        {
            "TESTING": True,
            "DATABASE_PATH": str(db_file),
            "ML_ARTIFACTS_DIR": str(artifacts_dir),
        }
    )
    yield test_app


@pytest.fixture()
def client(app):
    """Return a Flask test client."""
    return app.test_client()
