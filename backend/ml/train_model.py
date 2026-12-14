"""
Model Training Script for HealthTrack AI.

Loads the synthetic symptom dataset, validates and cleans records,
splits into stratified train/test sets (avoiding data leakage),
encodes symptoms via MultiLabelBinarizer, trains a RandomForestClassifier,
computes evaluation metrics and confusion matrix, and saves artifacts via joblib.
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer

# Allow running directly as `python ml/train_model.py` from backend/
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from ml.generate_dataset import generate_synthetic_dataset


def load_and_clean_dataset(dataset_path: Path) -> pd.DataFrame:
    """Load CSV dataset and perform cleaning and validation."""
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    df = pd.read_csv(dataset_path)
    required_cols = {"symptoms", "condition"}
    if not required_cols.issubset(df.columns):
        missing = required_cols - set(df.columns)
        raise ValueError(f"Dataset is missing required columns: {missing}")

    df = df.dropna(subset=["symptoms", "condition"]).copy()
    df["symptoms"] = df["symptoms"].astype(str).str.strip()
    df["condition"] = df["condition"].astype(str).str.strip()
    df = df[(df["symptoms"] != "") & (df["condition"] != "")]

    # Parse semicolon-separated symptoms into deduplicated, stripped lists
    df["symptom_list"] = df["symptoms"].apply(
        lambda s: sorted({item.strip() for item in s.split(";") if item.strip()})
    )
    df = df[df["symptom_list"].map(len) > 0].reset_index(drop=True)

    if len(df) < 20:
        raise ValueError("Dataset contains too few valid records for training.")

    return df


def train_and_save_model(
    dataset_path: Path,
    artifacts_dir: Path,
    test_size: float = 0.2,
    random_state: int = 42,
) -> dict:
    """Train RandomForestClassifier on synthetic dataset and persist artifacts."""
    df = load_and_clean_dataset(dataset_path)

    X_raw = df["symptom_list"].tolist()
    y_raw = df["condition"].tolist()

    # Stratified split BEFORE fitting encoders to prevent data leakage
    X_train_raw, X_test_raw, y_train_raw, y_test_raw = train_test_split(
        X_raw,
        y_raw,
        test_size=test_size,
        random_state=random_state,
        stratify=y_raw,
    )

    mlb = MultiLabelBinarizer()
    X_train = mlb.fit_transform(X_train_raw)
    X_test = mlb.transform(X_test_raw)

    label_encoder = LabelEncoder()
    y_train = label_encoder.fit_transform(y_train_raw)
    y_test = label_encoder.transform(y_test_raw)

    classifier = RandomForestClassifier(
        n_estimators=200,
        max_depth=None,
        min_samples_split=2,
        random_state=random_state,
        class_weight="balanced",
        n_jobs=1,
    )
    classifier.fit(X_train, y_train)

    y_pred = classifier.predict(X_test)

    accuracy = float(accuracy_score(y_test, y_pred))
    precision_weighted = float(
        precision_score(y_test, y_pred, average="weighted", zero_division=0)
    )
    recall_weighted = float(
        recall_score(y_test, y_pred, average="weighted", zero_division=0)
    )
    f1_weighted = float(
        f1_score(y_test, y_pred, average="weighted", zero_division=0)
    )
    precision_macro = float(
        precision_score(y_test, y_pred, average="macro", zero_division=0)
    )
    recall_macro = float(
        recall_score(y_test, y_pred, average="macro", zero_division=0)
    )
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))

    cm = confusion_matrix(y_test, y_pred).tolist()
    class_names = label_encoder.classes_.tolist()
    cls_report = classification_report(
        y_test,
        y_pred,
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )

    artifacts_dir.mkdir(parents=True, exist_ok=True)
    model_path = artifacts_dir / "model.joblib"
    encoder_path = artifacts_dir / "mlb_encoder.joblib"
    labels_path = artifacts_dir / "label_mapping.joblib"
    metrics_path = artifacts_dir / "model_metrics.json"

    label_mapping = {
        "classes": class_names,
        "index_to_label": {int(i): name for i, name in enumerate(class_names)},
        "label_to_index": {name: int(i) for i, name in enumerate(class_names)},
    }

    joblib.dump(classifier, model_path)
    joblib.dump(mlb, encoder_path)
    joblib.dump(label_mapping, labels_path)

    metrics = {
        "model_type": "RandomForestClassifier",
        "is_synthetic_dataset": True,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "total_records": int(len(df)),
        "train_records": int(len(X_train_raw)),
        "test_records": int(len(X_test_raw)),
        "num_features": int(len(mlb.classes_)),
        "supported_symptoms": mlb.classes_.tolist(),
        "num_classes": int(len(class_names)),
        "classes": class_names,
        "metrics": {
            "accuracy": round(accuracy, 4),
            "precision_weighted": round(precision_weighted, 4),
            "recall_weighted": round(recall_weighted, 4),
            "f1_weighted": round(f1_weighted, 4),
            "precision_macro": round(precision_macro, 4),
            "recall_macro": round(recall_macro, 4),
            "f1_macro": round(f1_macro, 4),
        },
        "confusion_matrix": {
            "labels": class_names,
            "matrix": cm,
        },
        "classification_report": cls_report,
    }

    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    return metrics


if __name__ == "__main__":
    data_path = BACKEND_DIR / "data" / "symptoms_dataset.csv"
    out_dir = BACKEND_DIR / "ml" / "artifacts"

    if not data_path.exists():
        print(f"Dataset not found; generating synthetic dataset at {data_path}...")
        generate_synthetic_dataset(data_path)

    results = train_and_save_model(data_path, out_dir)
    m = results["metrics"]
    print("=== HealthTrack AI Model Training Complete ===")
    print(f"Records: {results['total_records']} (Train: {results['train_records']}, Test: {results['test_records']})")
    print(f"Features (symptoms): {results['num_features']}, Classes: {results['num_classes']}")
    print(f"Accuracy:           {m['accuracy']:.4f}")
    print(f"Precision (weight): {m['precision_weighted']:.4f}")
    print(f"Recall (weight):    {m['recall_weighted']:.4f}")
    print(f"F1-Score (weight):  {m['f1_weighted']:.4f}")
    print("Confusion Matrix:")
    print(np.array(results["confusion_matrix"]["matrix"]))
    print(f"Artifacts saved to: {out_dir}")
