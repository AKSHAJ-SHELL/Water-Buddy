from fastapi import APIRouter, Depends
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.schemas import OnboardingIn, ZoneConfigIn, ZoneStatusOut
from app.data.database import get_db
from app.data.models import SensorReading, UserProfile, Zone

router = APIRouter()


@router.post("/onboarding")
def save_profile(payload: OnboardingIn, db: Session = Depends(get_db)) -> dict[str, str]:
    db.execute(delete(UserProfile))
    profile = UserProfile(
        zip_code=payload.zip_code,
        monthly_bill_usd=payload.monthly_bill_usd,
        outdoor_bill_pct=payload.outdoor_bill_pct,
        water_rate_per_gallon=payload.water_rate_per_gallon,
    )
    db.add(profile)
    db.commit()
    return {"status": "saved"}


@router.post("/zones")
def upsert_zone(payload: ZoneConfigIn, db: Session = Depends(get_db)) -> dict[str, str]:
    zone = db.scalar(select(Zone).where(Zone.sensor_id == payload.sensor_id))
    if not zone:
        zone = Zone(sensor_id=payload.sensor_id, zone_label=payload.zone_label)
        db.add(zone)
    zone.zone_label = payload.zone_label
    zone.plant_type = payload.plant_type
    zone.area_sq_ft = payload.area_sq_ft
    zone.root_depth_in = payload.root_depth_in
    zone.flow_rate_l_min = payload.flow_rate_l_min
    zone.home_assistant_entity_id = payload.home_assistant_entity_id
    db.commit()
    return {"status": "saved"}


@router.get("/zones", response_model=list[ZoneStatusOut])
def list_zones(db: Session = Depends(get_db)) -> list[ZoneStatusOut]:
    zones = db.scalars(select(Zone).order_by(Zone.zone_label.asc())).all()
    response: list[ZoneStatusOut] = []
    for zone in zones:
        latest = db.scalar(
            select(SensorReading)
            .where(SensorReading.zone_id == zone.id)
            .order_by(SensorReading.timestamp.desc())
        )
        response.append(
            ZoneStatusOut(
                sensor_id=zone.sensor_id,
                zone_label=zone.zone_label,
                plant_type=zone.plant_type,
                area_sq_ft=zone.area_sq_ft,
                root_depth_in=zone.root_depth_in,
                flow_rate_l_min=zone.flow_rate_l_min,
                home_assistant_entity_id=zone.home_assistant_entity_id,
                latest_moisture_pct=latest.moisture_pct if latest else None,
                latest_battery_pct=latest.battery_pct if latest else None,
                latest_timestamp=latest.timestamp if latest else None,
            )
        )
    return response
