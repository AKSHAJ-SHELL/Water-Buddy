from datetime import datetime, timedelta, timezone

import httpx
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.data.models import SensorReading, WeatherDaily, Zone


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def can_actuate_zone(db: Session, zone_label: str) -> tuple[bool, str]:
    zone = db.scalar(select(Zone).where(Zone.zone_label == zone_label))
    if not zone:
        return False, "Zone not found."
    reading = db.scalar(
        select(SensorReading)
        .where(SensorReading.zone_id == zone.id)
        .order_by(desc(SensorReading.timestamp))
    )
    if not reading:
        return False, "No sensor reading available for zone."
    if reading.timestamp.replace(tzinfo=timezone.utc) < (_utc_now() - timedelta(hours=6)):
        return False, "Sensor reading is stale (>6 hours old)."
    weather = db.scalar(select(WeatherDaily).order_by(desc(WeatherDaily.date)))
    if weather and weather.precip_forecast_in >= 0.25:
        return False, "Rain forecast high; irrigation blocked."
    return True, "Safety checks passed."


async def send_home_assistant_command(
    entity_id: str,
    zone_label: str,
    duration_min: float,
) -> tuple[bool, str, dict]:
    base_url = settings.home_assistant_url
    token = settings.home_assistant_token
    if not base_url or not token:
        return False, "Home Assistant not configured.", {}

    payload = {
        "entity_id": entity_id,
        "zone_label": zone_label,
        "duration_min": duration_min,
    }
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    url = f"{base_url.rstrip('/')}/api/services/switch/turn_on"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            response = await client.post(url, headers=headers, json=payload)
            response.raise_for_status()
    except Exception as exc:  # noqa: BLE001
        return False, f"Failed to send command: {exc}", payload
    return True, "Command sent to Home Assistant.", payload
