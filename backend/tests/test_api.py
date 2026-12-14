"""API integration tests for HealthTrack AI Flask endpoints."""

from app import create_app


def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"
    assert data["model_ready"] is True


def test_symptoms_endpoint(client):
    res = client.get("/api/symptoms")
    assert res.status_code == 200
    data = res.get_json()
    assert "symptoms" in data
    assert isinstance(data["symptoms"], list)
    assert data["count"] >= 25
    assert "Fever" in data["symptoms"]
    assert "Headache" in data["symptoms"]


def test_empty_symptom_validation(client):
    res = client.post("/api/predict", json={"symptoms": []})
    assert res.status_code == 400
    data = res.get_json()
    assert data["error"] == "Please enter at least one symptom"

    res_missing = client.post("/api/predict", json={})
    assert res_missing.status_code == 400
    assert res_missing.get_json()["error"] == "Please enter at least one symptom"


def test_invalid_request_format(client):
    res = client.post("/api/predict", data="not-json", content_type="text/plain")
    assert res.status_code == 400
    assert "Invalid request format" in res.get_json()["error"]


def test_successful_prediction_and_top_three_response(client):
    res = client.post(
        "/api/predict",
        json={
            "symptoms": ["Runny nose", "Sneezing", "Sore throat"],
            "notes": "Started yesterday morning",
        },
    )
    assert res.status_code == 200
    data = res.get_json()

    assert data["recognized_symptoms"] == ["Runny nose", "Sneezing", "Sore throat"]
    assert data["unknown_symptoms"] == []
    assert data["notes"] == "Started yesterday morning"
    assert len(data["predictions"]) == 3

    confidences = [p["confidence"] for p in data["predictions"]]
    assert confidences == sorted(confidences, reverse=True)
    assert data["predictions"][0]["rank_label"] == "Top Match"
    assert data["predictions"][1]["rank_label"] == "Second Match"
    assert data["predictions"][2]["rank_label"] == "Third Match"
    assert all(p["description"] for p in data["predictions"])


def test_unknown_symptom_handling(client):
    # Mix of valid and unknown symptom
    res_mixed = client.post(
        "/api/predict",
        json={"symptoms": ["Fever", "Unicornitis"]},
    )
    assert res_mixed.status_code == 200
    mixed_data = res_mixed.get_json()
    assert mixed_data["recognized_symptoms"] == ["Fever"]
    assert mixed_data["unknown_symptoms"] == ["Unicornitis"]
    assert len(mixed_data["predictions"]) == 3

    # Only unknown symptoms
    res_only_unknown = client.post(
        "/api/predict",
        json={"symptoms": ["Unicornitis", "MadeUpSymptom"]},
    )
    assert res_only_unknown.status_code == 422
    unknown_data = res_only_unknown.get_json()
    assert unknown_data["recognized_symptoms"] == []
    assert unknown_data["unknown_symptoms"] == ["Unicornitis", "MadeUpSymptom"]


def test_model_failure_handling_missing_artifacts(tmp_path):
    broken_app = create_app(
        {
            "TESTING": True,
            "DATABASE_PATH": str(tmp_path / "broken.db"),
            "ML_ARTIFACTS_DIR": str(tmp_path / "nonexistent_artifacts"),
        }
    )
    broken_client = broken_app.test_client()

    health_res = broken_client.get("/api/health")
    assert health_res.status_code == 200
    assert health_res.get_json()["model_ready"] is False

    predict_res = broken_client.post("/api/predict", json={"symptoms": ["Fever"]})
    assert predict_res.status_code == 503
    assert predict_res.get_json()["error"] == "Unable to predict conditions at this time"


def test_save_retrieve_and_delete_history(client):
    # Initially empty
    empty_res = client.get("/api/history")
    assert empty_res.status_code == 200
    assert empty_res.get_json()["assessments"] == []

    # Run prediction first
    pred_res = client.post(
        "/api/predict",
        json={"symptoms": ["Fever", "Chills", "Body pain"]},
    )
    pred_data = pred_res.get_json()

    # Save prediction
    save_res = client.post(
        "/api/save-result",
        json={
            "selected_symptoms": pred_data["recognized_symptoms"],
            "predictions": pred_data["predictions"],
            "notes": "Test check",
            "inconclusive": pred_data["inconclusive"],
            "analyzed_at": pred_data["analyzed_at"],
        },
    )
    assert save_res.status_code == 201
    saved = save_res.get_json()["assessment"]
    assessment_id = saved["id"]
    assert saved["selected_symptoms"] == ["Fever", "Chills", "Body pain"]
    assert len(saved["predictions"]) == 3

    # Retrieve list
    list_res = client.get("/api/history")
    assert list_res.status_code == 200
    list_data = list_res.get_json()
    assert list_data["total"] == 1
    assert list_data["assessments"][0]["id"] == assessment_id

    # Retrieve single item
    item_res = client.get(f"/api/history/{assessment_id}")
    assert item_res.status_code == 200
    assert item_res.get_json()["assessment"]["id"] == assessment_id

    # Delete item
    del_res = client.delete(f"/api/history/{assessment_id}")
    assert del_res.status_code == 200

    # Verify deleted
    missing_res = client.get(f"/api/history/{assessment_id}")
    assert missing_res.status_code == 404
    assert client.delete(f"/api/history/{assessment_id}").status_code == 404


def test_unknown_api_route_returns_json_404(client):
    res = client.get("/api/does-not-exist")
    assert res.status_code == 404
    assert res.get_json()["error"] == "Requested resource was not found."


def test_serves_built_frontend_when_present(tmp_path):
    dist_dir = tmp_path / "dist"
    dist_dir.mkdir()
    (dist_dir / "index.html").write_text("<html><body>HealthTrack UI</body></html>", encoding="utf-8")

    unified_app = create_app(
        {
            "TESTING": True,
            "DATABASE_PATH": str(tmp_path / "unified.db"),
            "ML_ARTIFACTS_DIR": str(tmp_path / "missing"),
            "FRONTEND_DIST_DIR": str(dist_dir),
        }
    )
    test_client = unified_app.test_client()

    root_res = test_client.get("/")
    assert root_res.status_code == 200
    assert b"HealthTrack UI" in root_res.data

    api_404 = test_client.get("/api/nonexistent")
    assert api_404.status_code == 404
    assert api_404.get_json()["error"] == "Requested resource was not found."
