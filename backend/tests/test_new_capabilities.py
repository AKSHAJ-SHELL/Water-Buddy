from datetime import datetime, timezone

from fastapi.testclient import TestClient
from sqlalchemy import func, select

from app.data.database import SessionLocal
from app.data.models import WateringEvent
from app.main import app


def _seed_zone_and_reading(client: TestClient, sensor_id: str = "zone-cap-test", zone_label: str = "Cap Test Zone") -> None:
    client.post(
        "/api/zones",
        json={
            "sensor_id": sensor_id,
            "zone_label": zone_label,
            "plant_type": "grass",
            "area_sq_ft": 80,
            "root_depth_in": 6,
            "flow_rate_l_min": 7.6,
        },
    )
    client.post(
        "/api/readings",
        json={
            "sensor_id": sensor_id,
            "moisture_pct": 30.0,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "zone_label": zone_label,
            "battery_pct": 95,
        },
    )


def test_recommendation_context_endpoint() -> None:
    with TestClient(app) as client:
        _seed_zone_and_reading(client)
        response = client.get("/api/recommendations/current")
        assert response.status_code == 200
        payload = response.json()
        assert "deterministic_schedule" in payload
        assert "llm_schedule" in payload
        assert "weather_source" in payload


def test_schedule_weekly_get_is_read_only() -> None:
    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-readonly-test", zone_label="ReadOnly Zone")
        with SessionLocal() as db:
            before = db.scalar(select(func.count(WateringEvent.id))) or 0
        first = client.get("/api/schedule/weekly")
        second = client.get("/api/schedule/weekly")
        assert first.status_code == 200
        assert second.status_code == 200
        with SessionLocal() as db:
            after = db.scalar(select(func.count(WateringEvent.id))) or 0
        assert after == before


def test_knowledge_ingest_and_query() -> None:
    with TestClient(app) as client:
        ingest = client.post(
            "/api/knowledge/ingest",
            json={
                "source_id": "uc-anr-tomato",
                "title": "UC ANR Tomato Care",
                "url": "https://example.org/uc-anr-tomato",
                "raw_text": (
                    "Tomatoes in Bay Area gardens benefit from deep, infrequent watering. "
                    "Check soil moisture before irrigating and reduce watering on rainy days."
                ),
            },
        )
        assert ingest.status_code == 200
        query = client.post("/api/knowledge/query", json={"query": "how should I water tomatoes", "top_k": 3})
        assert query.status_code == 200
        payload = query.json()
        assert "answer" in payload
        assert len(payload["citations"]) >= 1


def test_knowledge_ingest_file_txt() -> None:
    with TestClient(app) as client:
        upload = client.post(
            "/api/knowledge/ingest-file",
            data={
                "source_id": "uc-anr-file",
                "title": "UC ANR File",
                "url": "https://example.org/uc-anr-file",
            },
            files={
                "file": ("care-guide.txt", b"Water deeply and less frequently. Avoid watering before expected rain.", "text/plain")
            },
        )
        assert upload.status_code == 200
        payload = upload.json()
        assert payload["source_id"] == "uc-anr-file"
        query = client.post("/api/knowledge/query", json={"query": "watering before rain", "top_k": 3})
        assert query.status_code == 200
        assert len(query.json()["citations"]) >= 1


def test_knowledge_ingest_file_rejects_unsupported_type() -> None:
    with TestClient(app) as client:
        upload = client.post(
            "/api/knowledge/ingest-file",
            data={
                "source_id": "bad-file",
                "title": "Unsupported File",
            },
            files={
                "file": ("care-guide.csv", b"watering,twice-weekly", "text/csv")
            },
        )
        assert upload.status_code == 400
        assert "Unsupported file type" in upload.json()["detail"]


def test_automation_sprinkler_dry_run_success() -> None:
    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-auto-test", zone_label="Auto Test Zone")
        client.post(
            "/api/zones",
            json={
                "sensor_id": "zone-auto-test",
                "zone_label": "Auto Test Zone",
                "plant_type": "grass",
                "area_sq_ft": 80,
                "root_depth_in": 6,
                "flow_rate_l_min": 7.6,
                "home_assistant_entity_id": "switch.sprinkler_auto_test",
            },
        )
        response = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Auto Test Zone", "duration_min": 10, "dry_run": True},
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] == "dry_run"
        assert payload["command_payload"]["entity_id"] == "switch.sprinkler_auto_test"


def test_automation_sprinkler_live_send_records_watering_event(monkeypatch) -> None:
    async def fake_send_home_assistant_command(entity_id: str, zone_label: str, duration_min: float) -> tuple[bool, str, dict]:
        return True, "Command sent to Home Assistant.", {
            "entity_id": entity_id,
            "zone_label": zone_label,
            "duration_min": duration_min,
        }

    monkeypatch.setattr("app.api.routes.automation.send_home_assistant_command", fake_send_home_assistant_command)

    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-live-send", zone_label="Live Send Zone")
        client.post(
            "/api/zones",
            json={
                "sensor_id": "zone-live-send",
                "zone_label": "Live Send Zone",
                "plant_type": "grass",
                "area_sq_ft": 80,
                "root_depth_in": 6,
                "flow_rate_l_min": 7.6,
                "home_assistant_entity_id": "switch.live_send_zone",
            },
        )
        with SessionLocal() as db:
            before = db.scalar(select(func.count(WateringEvent.id))) or 0
        response = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Live Send Zone", "duration_min": 12, "dry_run": False},
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] == "sent"
        assert payload["command_payload"]["entity_id"] == "switch.live_send_zone"
        with SessionLocal() as db:
            after = db.scalar(select(func.count(WateringEvent.id))) or 0
        assert after == before + 1


def test_automation_sprinkler_failed_send_does_not_record_event(monkeypatch) -> None:
    async def fake_send_home_assistant_command(entity_id: str, zone_label: str, duration_min: float) -> tuple[bool, str, dict]:
        return False, "Failed to send command: simulated outage", {
            "entity_id": entity_id,
            "zone_label": zone_label,
            "duration_min": duration_min,
        }

    monkeypatch.setattr("app.api.routes.automation.send_home_assistant_command", fake_send_home_assistant_command)

    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-send-fail", zone_label="Send Fail Zone")
        client.post(
            "/api/zones",
            json={
                "sensor_id": "zone-send-fail",
                "zone_label": "Send Fail Zone",
                "plant_type": "grass",
                "area_sq_ft": 80,
                "root_depth_in": 6,
                "flow_rate_l_min": 7.6,
                "home_assistant_entity_id": "switch.send_fail_zone",
            },
        )
        with SessionLocal() as db:
            before = db.scalar(select(func.count(WateringEvent.id))) or 0
        response = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Send Fail Zone", "duration_min": 12, "dry_run": False},
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] == "blocked"
        assert payload["command_payload"]["entity_id"] == "switch.send_fail_zone"
        with SessionLocal() as db:
            after = db.scalar(select(func.count(WateringEvent.id))) or 0
        assert after == before


def test_automation_zone_uses_per_zone_ha_entity_mapping() -> None:
    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-a", zone_label="Zone A")
        _seed_zone_and_reading(client, sensor_id="zone-b", zone_label="Zone B")
        client.post(
            "/api/zones",
            json={
                "sensor_id": "zone-a",
                "zone_label": "Zone A",
                "plant_type": "grass",
                "area_sq_ft": 80,
                "root_depth_in": 6,
                "flow_rate_l_min": 7.6,
                "home_assistant_entity_id": "switch.zone_a",
            },
        )
        client.post(
            "/api/zones",
            json={
                "sensor_id": "zone-b",
                "zone_label": "Zone B",
                "plant_type": "grass",
                "area_sq_ft": 80,
                "root_depth_in": 6,
                "flow_rate_l_min": 7.6,
                "home_assistant_entity_id": "switch.zone_b",
            },
        )
        zone_a = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Zone A", "duration_min": 5, "dry_run": True},
        )
        zone_b = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Zone B", "duration_min": 5, "dry_run": True},
        )
        assert zone_a.status_code == 200
        assert zone_b.status_code == 200
        assert zone_a.json()["command_payload"]["entity_id"] == "switch.zone_a"
        assert zone_b.json()["command_payload"]["entity_id"] == "switch.zone_b"


def test_automation_sprinkler_blocked_when_zone_mapping_missing() -> None:
    with TestClient(app) as client:
        _seed_zone_and_reading(client, sensor_id="zone-no-map", zone_label="NoMap Zone")
        response = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "NoMap Zone", "duration_min": 10, "dry_run": True},
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] == "blocked"
        assert "home_assistant_entity_id" in payload["reason"]


def test_automation_sprinkler_blocked_for_unknown_zone() -> None:
    with TestClient(app) as client:
        response = client.post(
            "/api/automation/sprinkler",
            json={"zone_label": "Missing Zone", "duration_min": 10, "dry_run": True},
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] == "blocked"
