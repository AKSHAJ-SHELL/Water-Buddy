from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.main import app


def test_health() -> None:
    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"


def test_ingest_and_fetch_latest_reading() -> None:
    with TestClient(app) as client:
        payload = {
            "sensor_id": "zone-front-test",
            "moisture_pct": 38.0,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "zone_label": "Front Lawn",
            "battery_pct": 98,
        }
        ingest = client.post("/api/readings", json=payload)
        assert ingest.status_code == 200

        latest = client.get("/api/readings/latest")
        assert latest.status_code == 200
        assert any(item["sensor_id"] == "zone-front-test" for item in latest.json())

        zones = client.get("/api/zones")
        assert zones.status_code == 200
        assert any(item["sensor_id"] == "zone-front-test" for item in zones.json())
