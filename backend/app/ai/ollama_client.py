import json
from typing import Any

import httpx

from app.core.config import settings


def build_prompt(sensor_lines: list[str], weather_line: str, et0_in_day: float, water_rate: float) -> str:
    return (
        "You are a precision irrigation advisor for Bay Area, California gardens.\n"
        "Return only compact JSON with keys: schedule, weekly_gallons_needed, estimated_savings_vs_baseline, tips.\n"
        f"Current Sensor Data:\n{chr(10).join(sensor_lines)}\n"
        f"Weather: {weather_line}\n"
        f"CIMIS ET0 today: {et0_in_day:.3f} in/day\n"
        f"Water rate: ${water_rate:.4f}/gallon\n"
    )


def fallback_payload(default_schedule: list[dict[str, Any]], weekly_gallons: float, savings_pct: float) -> dict[str, Any]:
    return {
        "schedule": default_schedule,
        "weekly_gallons_needed": weekly_gallons,
        "estimated_savings_vs_baseline": savings_pct,
        "tips": ["Deterministic fallback used because LLM output was unavailable."],
    }


async def get_llm_schedule(prompt: str) -> dict[str, Any] | None:
    url = f"{settings.ollama_base_url}/api/generate"
    payload = {
        "model": settings.ollama_model,
        "prompt": prompt,
        "stream": False,
        "format": "json",
    }
    try:
        async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            raw = response.json().get("response", "{}")
            parsed = json.loads(raw)
    except Exception:
        return None

    if not isinstance(parsed, dict):
        return None
    if not {"schedule", "weekly_gallons_needed", "estimated_savings_vs_baseline"}.issubset(parsed.keys()):
        return None
    return parsed
