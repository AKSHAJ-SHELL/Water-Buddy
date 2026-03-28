from app.domain.irrigation import IrrigationInput, compute_watering_duration


def test_irrigation_duration_is_clamped_and_non_negative() -> None:
    result = compute_watering_duration(
        IrrigationInput(
            plant_type="veggies",
            moisture_pct=0,
            area_sq_ft=2000,
            root_depth_in=24,
            flow_rate_l_min=1,
            et0_in_day=0.3,
            forecast_rain_in=0,
        )
    )
    assert 0 <= result.duration_min <= 60
    assert result.gallons_needed >= 0


def test_irrigation_skips_when_rain_is_high() -> None:
    result = compute_watering_duration(
        IrrigationInput(
            plant_type="grass",
            moisture_pct=30,
            area_sq_ft=80,
            root_depth_in=6,
            flow_rate_l_min=7.6,
            et0_in_day=0.15,
            forecast_rain_in=0.4,
        )
    )
    assert result.duration_min == 0.0
    assert result.reason == "skip_due_to_rain"
