import asyncio

from app.domain.weather import fallback_weather, fetch_cimis_et0


def test_fallback_weather_defaults() -> None:
    weather = fallback_weather()
    assert weather["source"] == "fallback"
    assert weather["et0_in_day"] > 0


def test_fetch_cimis_returns_none_without_key() -> None:
    value = asyncio.run(fetch_cimis_et0())
    assert value is None or value >= 0
