from app.ai.ollama_client import build_prompt, fallback_payload


def test_build_prompt_contains_contract() -> None:
    prompt = build_prompt(
        sensor_lines=["- Front Lawn: 32.0% moisture"],
        weather_line="precip 0.0 in, temp 72F, wind 5 mph",
        et0_in_day=0.18,
        water_rate=0.007,
    )
    assert "Return only compact JSON" in prompt
    assert "CIMIS ET0 today" in prompt


def test_fallback_payload_shape() -> None:
    payload = fallback_payload(
        default_schedule=[{"zone": "Front Lawn", "day": "Mon", "duration_min": 9.0, "reason": "irrigate_by_deficit"}],
        weekly_gallons=123.4,
        savings_pct=22.5,
    )
    assert "schedule" in payload
    assert payload["weekly_gallons_needed"] == 123.4
