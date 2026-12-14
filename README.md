# HealthTrack AI – AI-Powered Symptom Checker

> **MEDICAL DISCLAIMER:** HealthTrack AI is for educational and informational purposes only. It is **not** a medical diagnosis tool, its predictions are **not** medically validated, and it must **never** replace consultation with a qualified healthcare professional.

---

## 1. Project Overview

**HealthTrack AI** is a full-stack educational healthcare technology web application that helps users explore potential health conditions based on the symptoms they select. It combines a responsive React + Tailwind CSS dashboard, a Flask REST API backend, a Scikit-learn Random Forest classification pipeline trained on a synthetic symptom-condition dataset, and local SQLite persistence for saving and managing assessment reports.

---

## 2. Problem Statement

People experiencing everyday symptoms frequently search online for information and encounter overwhelming, unstructured, or alarming results. HealthTrack AI demonstrates how a structured, accessible web interface backed by a transparent multi-label machine learning model can organize symptom inputs, surface top candidate conditions with model confidence scores, and clearly communicate educational context alongside strict non-diagnostic disclaimers.

---

## 3. Features

- **Healthcare Dashboard:** Landing overview with live database-backed metrics (`Total Assessments`, `Last Assessment`, `Available Symptoms`, `Health Insights`), a quick-start Symptom Checker card, and a Recharts summary chart of saved reports.
- **Interactive Symptom Checker:** Searchable catalog of 30 symptoms with selectable chips, selected-symptom management (individual remove + Clear All), optional notes, mandatory empty-input validation (`"Please enter at least one symptom"`), and loading indicators.
- **Machine Learning Condition Insights:** Flask API powered by a trained `RandomForestClassifier` returning the top three predicted conditions ranked by actual model probabilities (`predict_proba`), along with educational descriptions, commonly associated symptoms, general guidance, and a Recharts confidence comparison chart.
- **Graceful Edge-Case Handling:** Detects unknown symptoms, flags low-confidence outputs as inconclusive when evidence is insufficient, and handles backend/model failures cleanly without exposing stack traces.
- **Local Report Persistence (My Health Reports):** Saves assessments to SQLite, displays saved reports in a clean table with a detailed view modal, and supports deleting reports.
- **Responsive Design:** Accessible sidebar navigation (collapsible mobile drawer), sticky top bar with live API status indicator, and toast notifications.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, JavaScript, Tailwind CSS v4, Lucide React, Recharts |
| **Backend** | Python 3.13, Flask, Flask-CORS, python-dotenv, REST JSON API |
| **Machine Learning** | Pandas, NumPy, Scikit-learn (`MultiLabelBinarizer`, `LabelEncoder`, `RandomForestClassifier`), Joblib |
| **Storage** | SQLite (parameterized queries), Joblib serialized model artifacts |
| **Testing** | Pytest (backend API & ML tests), Vitest + React Testing Library + jsdom (frontend tests) |

---

## 5. System Architecture

```text
+---------------------------+        HTTP / JSON         +------------------------------+
|  React + Vite Frontend    | <------------------------> |     Flask REST API           |
|  - Dashboard              |   GET  /api/health         |  - Route Blueprints          |
|  - Symptom Checker        |   GET  /api/symptoms       |  - Prediction Service        |
|  - Results & Charts       |   POST /api/predict        |  - History Service           |
|  - My Health Reports      |   POST /api/save-result    +--------------+---------------+
+---------------------------+   GET  /api/history                       |
                                DELETE /api/history/<id>                |
                                                         +--------------+---------------+
                                                         |                              |
                                                         v                              v
                                            +------------------------+     +------------------------+
                                            |   ML Inference Engine  |     |    SQLite Database     |
                                            |   (ml/predict.py)      |     |   (app/database/db.py) |
                                            |   - model.joblib       |     |   - assessments table  |
                                            |   - mlb_encoder.joblib |     +------------------------+
                                            |   - label_mapping      |
                                            +------------------------+
```

---

## 6. Project Folder Structure

```text
Health Track/
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── db.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── condition_info.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── health_routes.py
│   │   │   ├── history_routes.py
│   │   │   └── predict_routes.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── history_service.py
│   │   │   └── prediction_service.py
│   │   └── __init__.py
│   ├── data/
│   │   └── symptoms_dataset.csv
│   ├── ml/
│   │   ├── artifacts/
│   │   │   ├── label_mapping.joblib
│   │   │   ├── mlb_encoder.joblib
│   │   │   ├── model.joblib
│   │   │   └── model_metrics.json
│   │   ├── __init__.py
│   │   ├── generate_dataset.py
│   │   ├── predict.py
│   │   └── train_model.py
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_api.py
│   │   └── test_ml.py
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── __tests__/
│   │   │   └── App.test.jsx
│   │   ├── components/
│   │   │   ├── DisclaimerBanner.jsx
│   │   │   ├── Logo.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── TopBar.jsx
│   │   ├── hooks/
│   │   │   └── useHealthTrackData.js
│   │   ├── pages/
│   │   │   ├── AboutPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   ├── ResultsPage.jsx
│   │   │   └── SymptomCheckerPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── setupTests.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Dataset Description

The dataset at `backend/data/symptoms_dataset.csv` is **100% synthetic** and generated deterministically (`seed=42`) by `backend/ml/generate_dataset.py` solely to demonstrate the ML training and inference pipeline.

- **Total Records:** 480 synthetic samples (40 records per condition)
- **Symptoms Supported:** 30 symptoms (`Fever`, `Headache`, `Cough`, `Cold`, `Sore throat`, `Fatigue`, `Body pain`, `Nausea`, `Vomiting`, `Diarrhea`, `Abdominal pain`, `Chest discomfort`, `Shortness of breath`, `Dizziness`, `Joint pain`, `Muscle pain`, `Skin rash`, `Itching`, `Sneezing`, `Runny nose`, `Chills`, `Loss of appetite`, `Weakness`, `Back pain`, `Eye irritation`, `Frequent urination`, `Heartburn`, `Nasal congestion`, `Light sensitivity`, `Bloating`)
- **Conditions Covered (12):** `Acid Reflux`, `Allergy`, `Bronchitis`, `Common Cold`, `Food Poisoning`, `Gastroenteritis`, `Influenza`, `Migraine`, `Sinusitis`, `Tension Headache`, `Urinary Tract Infection`, `Viral Fever`
- **Format:** `record_id,symptoms,condition,is_synthetic` where `symptoms` contains semicolon-separated symptom names.

---

## 8. ML Algorithm Explanation

HealthTrack AI uses a **Random Forest Classifier** (`RandomForestClassifier` with `n_estimators=200`, `class_weight="balanced"`, `random_state=42`) paired with `MultiLabelBinarizer` encoding:

1. Each user symptom set is transformed into a 30-dimensional binary vector (`1` if the symptom is present, `0` otherwise).
2. The Random Forest aggregates class vote proportions across 200 decision trees via `predict_proba()`.
3. Conditions are ranked by descending predicted probability, and the top three matches are returned with percentage confidence scores (`round(probability * 100, 1)`).
4. If the highest predicted probability falls below the configurable `INCONCLUSIVE_CONFIDENCE_THRESHOLD` (default `0.22`), the API marks the result `inconclusive: true`.

---

## 9. Model Training Workflow

Implemented in `backend/ml/train_model.py`:

1. Load `backend/data/symptoms_dataset.csv` with Pandas and validate/clean rows.
2. Perform a **stratified 80/20 train/test split** (`384` train / `96` test records) **before** fitting encoders to prevent data leakage.
3. Fit `MultiLabelBinarizer` on training symptom lists and `LabelEncoder` on training labels; transform test data using the fitted encoders.
4. Train `RandomForestClassifier` on the encoded training set.
5. Evaluate predictions on the held-out test set (accuracy, weighted & macro precision/recall/F1, confusion matrix, per-class report).
6. Persist `model.joblib`, `mlb_encoder.joblib`, `label_mapping.joblib`, and `model_metrics.json` in `backend/ml/artifacts/`.

---

## 10. Evaluation Metrics and Actual Results

Metrics recorded from running `backend/ml/train_model.py` (`backend/ml/artifacts/model_metrics.json`):

- **Dataset Split:** 480 total records (`384` train / `96` test, 8 test samples per class)
- **Accuracy:** `0.8438` (**84.38%**)
- **Precision (Weighted / Macro):** `0.8553` (**85.53%**)
- **Recall (Weighted / Macro):** `0.8438` (**84.38%**)
- **F1-Score (Weighted / Macro):** `0.8384` (**83.84%**)

Overlapping clinical profiles in the synthetic data (such as *Common Cold* vs. *Sinusitis*, *Food Poisoning* vs. *Gastroenteritis*, and *Influenza* vs. *Viral Fever*) produce realistic cross-class confusion and multi-candidate probability distributions rather than artificially inflated 100% scores.

---

## 11. API Documentation

Base URL: `http://127.0.0.1:5000/api`

### `GET /api/health`
Check backend availability and ML model readiness.
```json
{
  "status": "ok",
  "service": "HealthTrack AI API",
  "model_ready": true
}
```

### `GET /api/symptoms`
Retrieve the sorted list of symptoms recognized by the ML encoder.
```json
{
  "symptoms": ["Abdominal pain", "Back pain", "..."],
  "count": 30
}
```

### `GET /api/model-info`
Retrieve non-sensitive training metrics and supported condition classes from `model_metrics.json`.

### `POST /api/predict`
Analyze selected symptoms and return top 3 model predictions.

**Request:**
```json
{
  "symptoms": ["Runny nose", "Sneezing", "Sore throat"],
  "notes": "Started yesterday"
}
```
**Response (`200 OK`):**
```json
{
  "recognized_symptoms": ["Runny nose", "Sneezing", "Sore throat"],
  "unknown_symptoms": [],
  "inconclusive": false,
  "inconclusive_reason": null,
  "notes": "Started yesterday",
  "analyzed_at": "2026-12-14T18:00:00+00:00",
  "predictions": [
    {
      "rank": 1,
      "rank_label": "Top Match",
      "condition": "Common Cold",
      "confidence": 70.5,
      "probability": 0.705,
      "description": "...",
      "associated_symptoms": ["Runny nose", "Sneezing", "Sore throat", "Nasal congestion", "Cough"],
      "general_guidance": "..."
    }
  ]
}
```
**Empty Input (`400 Bad Request`):**
```json
{
  "error": "Please enter at least one symptom"
}
```

### `POST /api/save-result`
Save a prediction result to SQLite (`201 Created`).

### `GET /api/history`
Retrieve all saved assessments ordered newest first (`200 OK`).

### `GET /api/history/<id>`
Retrieve a specific saved assessment (`200 OK` or `404 Not Found`).

### `DELETE /api/history/<id>`
Delete a saved assessment by ID (`200 OK` or `404 Not Found`).

---

## 12. Frontend Setup Instructions

```bash
cd frontend
npm install
```

Optional: copy `.env.example` values or create `frontend/.env` with `VITE_API_BASE_URL=http://127.0.0.1:5000/api`.

---

## 13. Backend Setup Instructions

```bash
cd backend
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\python.exe -m pip install -r requirements.txt

# macOS / Linux:
source venv/bin/activate
pip install -r requirements.txt
```

---

## 14. How to Train the Model

```bash
cd backend
# Windows PowerShell:
.\venv\Scripts\python.exe ml\generate_dataset.py
.\venv\Scripts\python.exe ml\train_model.py
```

---

## 15. How to Run the Complete Application

1. **Start the Backend (Terminal 1):**
   ```bash
   cd backend
   .\venv\Scripts\python.exe run.py
   ```
   Backend runs at `http://127.0.0.1:5000`.

2. **Start the Frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.

---

## 16. How to Use the Application

1. Open `http://localhost:5173` in your browser to view the **Dashboard**.
2. Click **Check Your Symptoms** (or **Symptom Checker** in the sidebar).
3. Search and select one or more symptoms, optionally add notes, and click **Analyze Symptoms**.
4. Review the **Your Health Insights** page displaying the top three potential conditions, model confidence scores, progress bars, educational summaries, and comparison chart.
5. Click **Save Results** to store the assessment in SQLite, then visit **My Health Reports** to view or delete saved records.

---

## 17. Example Symptom Inputs and Outputs

Measured directly from the trained `SymptomPredictor`:

- **Input:** `["Runny nose", "Sneezing", "Sore throat"]`
  - **Top Match:** Common Cold (`70.5%` model confidence)
  - **Second Match:** Allergy (`22.5%` model confidence)
  - **Third Match:** Sinusitis (`4.0%` model confidence)

- **Input:** `["Fever"]`
  - **Top Match:** Viral Fever (`44.5%` model confidence)
  - **Second Match:** Influenza (`16.0%` model confidence)
  - **Third Match:** Common Cold (`9.5%` model confidence)

- **Input:** `["Fever", "Alien rash"]`
  - **Recognized:** `["Fever"]`
  - **Unknown Symptoms Flagged:** `["Alien rash"]`

---

## 18. Limitations

- **Synthetic Training Data:** The dataset is artificially generated and lacks real clinical prevalence, comorbidities, symptom severity, patient age, or medical history.
- **Closed Set of Conditions:** Only 12 predefined conditions and 30 symptoms are modeled.
- **No User Authentication:** Saved reports are stored locally in a single SQLite database file and are not isolated behind private user accounts.
- **Probability Interpretation:** Random Forest `predict_proba` reflects tree-vote fractions on synthetic samples, not calibrated clinical probabilities.

---

## 19. Medical Disclaimer

HealthTrack AI is strictly an educational software demonstration. It does **not** provide medical advice, diagnosis, or treatment, and its outputs are **not** clinically validated. If you are experiencing a medical emergency (such as severe chest pain, difficulty breathing, or sudden neurological symptoms), seek emergency medical care immediately. Always consult a qualified physician or licensed healthcare provider regarding any health concerns.

---

## 20. Future Improvements

- Add symptom severity, onset timing, and duration weighting.
- Incorporate probability calibration (e.g., Platt scaling / isotonic regression) and cross-validation comparisons across multiple classifiers.
- Add user authentication and encrypted multi-user report storage.
- Support exporting saved assessment summaries as PDF for personal reference.

---

## AI Usage

- **AI Tools Used:** **Gemini 4 Hydrogen (High)** via the Antigravity IDE agentic coding assistant.
- **Areas Assisted:** Scaffolding the modular React + Tailwind CSS frontend components, Flask API blueprints, SQLite database layer, synthetic dataset generator (`generate_dataset.py`), Scikit-learn training/prediction pipeline (`train_model.py`, `predict.py`), automated `pytest` and `vitest` test suites, and project documentation.
- **Manual Review, Modification, and Verification:**
  - Verified and adjusted the Random Forest `n_jobs` configuration (`n_jobs=1`) after observing Windows execution overhead during model training.
  - Replaced Vite 8 with Vite 6 (`^6.2.0`) in `frontend/package.json` after encountering a native `rolldown` binding issue under Node.js v20.18.0 on Windows.
  - Executed the dataset generator, ML training script, backend `pytest` suite, frontend `vitest` suite, production Vite build, and live end-to-end backend/frontend integration checks to verify actual outputs, metrics, and error-handling paths.
