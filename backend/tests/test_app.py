from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_healthcheck():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_dashboard_contains_summary():
    response = client.get("/api/v1/dashboard")
    assert response.status_code == 200
    payload = response.json()
    assert payload["summary"]["monthly_burn"] > 0
    assert payload["latest_receipt"]["summary"]["total"] > 0


def test_receipt_analysis():
    response = client.post(
        "/api/v1/receipts/analyze",
        json={
            "merchant": "Test Store",
            "raw_text": "Яйца 1200\nШоколад 900\nИтого 2100",
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["items"]) == 2
    assert payload["summary"]["total"] == 2100
