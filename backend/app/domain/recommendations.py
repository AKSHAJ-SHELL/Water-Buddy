from datetime import datetime, timedelta, timezone

from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.ai.ollama_client import build_prompt, fallback_payload, get_llm_schedule
from app.data.models import SensorReading, UserProfile, Zone
from app.domain.irrigation import IrrigationInput, compute_watering_duration
from app.domain.weather import get_daily_weather


def weekday_labels() -> list[str]:
    now = datetime.now(timezone.utc).date()
    return [(now + timedelta(days=i)).strftime("%a") for i in range(7)]


async def build_recommendation_payload(db: Session) -> dict:
    weather = await get_daily_weather(db)
    zones = db.scalars(select(Zone)).all()
    profile = db.scalar(select(UserProfile).order_by(desc(UserProfile.id)))
    water_rate = profile.water_rate_per_gallon if profile else 0.007
    days = weekday_labels()

    deterministic_schedule: list[dict] = []
    zone_moisture: dict[str, float] = {}
    total_gallons = 0.0
    warnings: list[str] = []
    sensor_lines: list[str] = []

    for idx, zone in enumerate(zones):
        latest = db.scalar(
            select(SensorReading)
            .where(SensorReading.zone_id == zone.id)
            .order_by(desc(SensorReading.timestamp))
        )
        moisture = latest.moisture_pct if latest else 45.0
        zone_moisture[zone.zone_label] = round(moisture, 2)
        if not latest:
            warnings.append(f"No recent sensor reading for {zone.zone_label}; using default moisture.")

        result = compute_watering_duration(
            IrrigationInput(
                plant_type=zone.plant_type,
                moisture_pct=moisture,
                area_sq_ft=zone.area_sq_ft,
                root_depth_in=zone.root_depth_in,
                flow_rate_l_min=zone.flow_rate_l_min,
                et0_in_day=weather.et0_in_day,
                forecast_rain_in=weather.precip_forecast_in,
            )
        )
        total_gallons += result.gallons_needed
        deterministic_schedule.append(
            {
                "zone": zone.zone_label,
                "day": days[idx % 7],
                "duration_min": result.duration_min,
                "reason": result.reason,
            }
        )
        sensor_lines.append(f"- {zone.zone_label}: {moisture:.1f}% moisture")

    baseline = 500.0
    savings_pct = max(0.0, ((baseline - total_gallons) / baseline) * 100)
    prompt = build_prompt(
        sensor_lines=sensor_lines,
        weather_line=f"precip {weather.precip_forecast_in} in, temp {weather.temp_f}F, wind {weather.wind_mph} mph",
        et0_in_day=weather.et0_in_day,
        water_rate=water_rate,
    )
    llm_payload = await get_llm_schedule(prompt)
    llm_used = llm_payload is not None
    llm_fallback_used = not llm_used

    payload = llm_payload or fallback_payload(
        default_schedule=deterministic_schedule,
        weekly_gallons=round(total_gallons, 2),
        savings_pct=round(savings_pct, 2),
    )
    llm_schedule = payload.get("schedule", deterministic_schedule)
    return {
        "generated_at": datetime.now(timezone.utc),
        "weather_source": weather.source,
        "et0_in_day": weather.et0_in_day,
        "precip_forecast_in": weather.precip_forecast_in,
        "zone_moisture": zone_moisture,
        "deterministic_schedule": deterministic_schedule,
        "llm_schedule": llm_schedule,
        "weekly_gallons_needed": float(payload.get("weekly_gallons_needed", round(total_gallons, 2))),
        "estimated_savings_vs_baseline": float(payload.get("estimated_savings_vs_baseline", round(savings_pct, 2))),
        "llm_used": llm_used,
        "llm_fallback_used": llm_fallback_used,
        "warnings": warnings,
    }
