"""Unit tests for the ML dataset generator, trainer, and predictor."""

from pathlib import Path
import sys

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from ml.generate_dataset import generate_synthetic_dataset
from ml.predict import InvalidSymptomInputError, ModelNotAvailableError, SymptomPredictor
from ml.train_model import train_and_save_model


def test_dataset_generation_and_training_pipeline(tmp_path):
    csv_path = tmp_path / "synthetic_test.csv"
    artifacts_dir = tmp_path / "artifacts"

    count = generate_synthetic_dataset(csv_path, samples_per_condition=20, seed=123)
    assert count >= 200

    metrics = train_and_save_model(csv_path, artifacts_dir)
    assert metrics["is_synthetic_dataset"] is True
    assert metrics["num_features"] >= 25
    assert metrics["num_classes"] >= 10
    assert metrics["metrics"]["accuracy"] > 0.5
    assert (artifacts_dir / "model.joblib").exists()
    assert (artifacts_dir / "mlb_encoder.joblib").exists()
    assert (artifacts_dir / "label_mapping.joblib").exists()

    predictor = SymptomPredictor(artifacts_dir)
    result = predictor.predict(["Headache", "Light sensitivity", "Nausea"], top_k=3)
    assert len(result["predictions"]) == 3
    assert result["predictions"][0]["condition"] == "Migraine"


def test_predictor_raises_on_empty_or_missing_model(tmp_path):
    predictor = SymptomPredictor(tmp_path / "missing")
    with pytest.raises(ModelNotAvailableError):
        predictor.predict(["Fever"])

    real_predictor = SymptomPredictor(BACKEND_DIR / "ml" / "artifacts")
    with pytest.raises(InvalidSymptomInputError, match="Please enter at least one symptom"):
        real_predictor.predict([])
