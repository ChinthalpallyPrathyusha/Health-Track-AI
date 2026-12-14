"""
Synthetic Symptom Dataset Generator for HealthTrack AI.

IMPORTANT DISCLAIMER:
This script generates a purely SYNTHETIC dataset for educational and
demonstration purposes only. It does NOT represent real clinical data
and must NEVER be used for actual medical diagnosis.
"""

import csv
import random
from pathlib import Path

SYMPTOMS_CATALOG = [
    "Fever",
    "Headache",
    "Cough",
    "Cold",
    "Sore throat",
    "Fatigue",
    "Body pain",
    "Nausea",
    "Vomiting",
    "Diarrhea",
    "Abdominal pain",
    "Chest discomfort",
    "Shortness of breath",
    "Dizziness",
    "Joint pain",
    "Muscle pain",
    "Skin rash",
    "Itching",
    "Sneezing",
    "Runny nose",
    "Chills",
    "Loss of appetite",
    "Weakness",
    "Back pain",
    "Eye irritation",
    "Frequent urination",
    "Heartburn",
    "Nasal congestion",
    "Light sensitivity",
    "Bloating",
]

# Weighted synthetic symptom profiles per condition (core vs. secondary symptoms)
CONDITION_PROFILES = {
    "Common Cold": {
        "core": ["Runny nose", "Sneezing", "Sore throat", "Cold", "Nasal congestion"],
        "secondary": ["Cough", "Fatigue", "Headache", "Eye irritation", "Fever"],
    },
    "Influenza": {
        "core": ["Fever", "Chills", "Body pain", "Muscle pain", "Fatigue", "Cough"],
        "secondary": ["Headache", "Sore throat", "Weakness", "Loss of appetite", "Joint pain"],
    },
    "Migraine": {
        "core": ["Headache", "Light sensitivity", "Nausea", "Dizziness"],
        "secondary": ["Fatigue", "Vomiting", "Weakness", "Eye irritation"],
    },
    "Allergy": {
        "core": ["Sneezing", "Runny nose", "Itching", "Eye irritation"],
        "secondary": ["Skin rash", "Nasal congestion", "Cough", "Fatigue", "Shortness of breath"],
    },
    "Gastroenteritis": {
        "core": ["Diarrhea", "Abdominal pain", "Nausea", "Vomiting"],
        "secondary": ["Fever", "Loss of appetite", "Weakness", "Fatigue", "Bloating", "Chills"],
    },
    "Food Poisoning": {
        "core": ["Vomiting", "Diarrhea", "Abdominal pain", "Nausea"],
        "secondary": ["Chills", "Fever", "Weakness", "Dizziness", "Loss of appetite"],
    },
    "Sinusitis": {
        "core": ["Nasal congestion", "Headache", "Runny nose", "Cold"],
        "secondary": ["Sore throat", "Cough", "Fatigue", "Eye irritation", "Fever"],
    },
    "Tension Headache": {
        "core": ["Headache", "Muscle pain", "Fatigue"],
        "secondary": ["Back pain", "Dizziness", "Eye irritation", "Weakness"],
    },
    "Viral Fever": {
        "core": ["Fever", "Chills", "Weakness", "Body pain", "Fatigue"],
        "secondary": ["Headache", "Loss of appetite", "Joint pain", "Muscle pain", "Skin rash"],
    },
    "Acid Reflux": {
        "core": ["Heartburn", "Chest discomfort", "Abdominal pain", "Bloating"],
        "secondary": ["Nausea", "Sore throat", "Cough", "Loss of appetite"],
    },
    "Bronchitis": {
        "core": ["Cough", "Shortness of breath", "Chest discomfort", "Fatigue"],
        "secondary": ["Sore throat", "Fever", "Chills", "Body pain", "Nasal congestion"],
    },
    "Urinary Tract Infection": {
        "core": ["Frequent urination", "Abdominal pain", "Back pain"],
        "secondary": ["Fever", "Chills", "Fatigue", "Nausea", "Weakness"],
    },
}


def generate_synthetic_dataset(
    output_path: Path,
    samples_per_condition: int = 40,
    seed: int = 42,
) -> int:
    """
    Generate a deterministic synthetic dataset of symptom combinations and conditions.

    Returns the number of generated records.
    """
    rng = random.Random(seed)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    record_id = 1

    for condition, profile in CONDITION_PROFILES.items():
        core = profile["core"]
        secondary = profile["secondary"]

        for idx in range(samples_per_condition):
            # Pick 2 to min(4, len(core)) core symptoms
            num_core = rng.randint(2, min(4, len(core)))
            selected_core = rng.sample(core, num_core)

            # Pick 1 to min(3, len(secondary)) secondary symptoms
            num_secondary = rng.randint(1, min(3, len(secondary)))
            selected_secondary = rng.sample(secondary, num_secondary)

            combined = sorted(set(selected_core + selected_secondary))

            # Ensure every symptom in SYMPTOMS_CATALOG is well represented
            if idx == 0 and condition == "Allergy" and "Skin rash" not in combined:
                combined = sorted(set(combined + ["Skin rash"]))

            rows.append(
                {
                    "record_id": record_id,
                    "symptoms": ";".join(combined),
                    "condition": condition,
                    "is_synthetic": True,
                }
            )
            record_id += 1

    rng.shuffle(rows)
    for i, row in enumerate(rows, start=1):
        row["record_id"] = i

    with open(output_path, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f, fieldnames=["record_id", "symptoms", "condition", "is_synthetic"]
        )
        writer.writeheader()
        writer.writerows(rows)

    return len(rows)


if __name__ == "__main__":
    default_out = Path(__file__).resolve().parent.parent / "data" / "symptoms_dataset.csv"
    count = generate_synthetic_dataset(default_out)
    print(f"Generated {count} synthetic records at {default_out}")
