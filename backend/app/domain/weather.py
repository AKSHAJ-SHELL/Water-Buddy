from datetime import date, datetime

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.data.models import WeatherDaily


def fallback_weather() -> dict:
    return {
        "date": date.today(),
        "et0_in_day": 0.15,
        "precip_forecast_in": 0.0,
        "temp_f": 68.0,
        "wind_mph": 6.0,
        "source": "fallback",
    }


async def fetch_openweather_forecast(lat: float, lon: float) -> dict:
    if not settings.openweather_api_key:
        return fallback_weather()
    url = f"{settings.openweather_base_url}/onecall"
    params = {"lat": lat, "lon": lon, "exclude": "minutely,alerts", "units": "imperial", "appid": settings.openweather_api_key}
    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        payload = response.json()
    today = payload["daily"][0]
    return {
        "date": date.today(),
        "et0_in_day": 0.15,
        "precip_forecast_in": float(today.get("rain", 0.0)),
        "temp_f": float(today["temp"]["max"]),
        "wind_mph": float(today.get("wind_speed", 5.0)),
        "source": "openweather",
    }


async def fetch_cimis_et0() -> float | None:
    if not settings.cimis_api_key:
        return None
    params = {
        "appKey": settings.cimis_api_key,
        "targets": 170,
        "dataItems": "day-eto",
        "startDate": date.today().isoformat(),
        "endDate": date.today().isoformat(),
        "unitOfMeasure": "M",
    }
    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(f"{settings.cimis_base_url}/data", params=params)
        response.raise_for_status()
        data = response.json()
    records = data.get("Data", {}).get("Providers", [{}])[0].get("Records", [])
    if not records:
        return None
    mm_value = float(records[0]["DayEto"]["Value"])
    return round(mm_value / 25.4, 3)


async def get_daily_weather(db: Session, lat: float = 37.8044, lon: float = -122.2712) -> WeatherDaily:
    today = date.today()
    cached = db.scalar(select(WeatherDaily).where(WeatherDaily.date == today))
    if cached:
        return cached

    weather = await fetch_openweather_forecast(lat=lat, lon=lon)
    cimis_et0 = await fetch_cimis_et0()
    if cimis_et0 is not None:
        weather["et0_in_day"] = cimis_et0
        weather["source"] = "cimis+openweather"

    row = WeatherDaily(
        date=today,
        et0_in_day=weather["et0_in_day"],
        precip_forecast_in=weather["precip_forecast_in"],
        precip_actual_in=0.0,
        temp_f=weather["temp_f"],
        wind_mph=weather["wind_mph"],
        source=weather["source"],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row
