from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.schemas import SensorReadingIn, SensorReadingOut
from app.data.database import get_db
from app.data.models import SensorReading, Zone
from app.domain.sensor_quality import evaluate_sensor_quality

router = APIRouter()


@router.post("/readings")
def ingest_reading(payload: SensorReadingIn, db: Session = Depends(get_db)) -> dict[str, str]:
    zone = db.scalar(select(Zone).where(Zone.sensor_id == payload.sensor_id))
    if not zone:
        zone = Zone(sensor_id=payload.sensor_id, zone_label=payload.zone_label)
        db.add(zone)
        db.flush()

    recent = db.scalars(
        select(SensorReading.moisture_pct)
        .where(SensorReading.sensor_id == payload.sensor_id)
        .order_by(desc(SensorReading.timestamp))
        .limit(3)
    ).all()
    quality = evaluate_sensor_quality(payload.moisture_pct, list(reversed(recent)))
    reading = SensorReading(
        sensor_id=payload.sensor_id,
        zone_id=zone.id,
        moisture_pct=quality.normalized_moisture_pct,
        battery_pct=payload.battery_pct,
        timestamp=payload.timestamp,
        quality_flag=quality.quality_flag,
    )
    db.add(reading)
    db.commit()
    return {"status": "accepted"}


@router.get("/readings/latest", response_model=list[SensorReadingOut])
def latest_readings(db: Session = Depends(get_db)) -> list[SensorReadingOut]:
    latest_by_sensor = db.execute(
        select(SensorReading, Zone.zone_label)
        .join(Zone, Zone.id == SensorReading.zone_id)
        .order_by(SensorReading.sensor_id, desc(SensorReading.timestamp))
    ).all()
    results = []
    seen: set[str] = set()
    for row, zone_label in latest_by_sensor:
        if row.sensor_id in seen:
            continue
        seen.add(row.sensor_id)
        results.append(
            SensorReadingOut(
                sensor_id=row.sensor_id,
                zone_label=zone_label,
                moisture_pct=row.moisture_pct,
                battery_pct=row.battery_pct,
                quality_flag=row.quality_flag,
                timestamp=row.timestamp or datetime.utcnow(),
            )
        )
    return results
