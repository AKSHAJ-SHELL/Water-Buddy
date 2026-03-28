from dataclasses import dataclass

PLANT_FIELD_CAPACITY = {
    "grass": 60.0,
    "veggies": 70.0,
    "shrubs": 50.0,
    "flowers": 55.0,
    "pots": 65.0,
}


@dataclass(slots=True)
class IrrigationInput:
    plant_type: str
    moisture_pct: float
    area_sq_ft: float
    root_depth_in: float
    flow_rate_l_min: float
    et0_in_day: float
    forecast_rain_in: float


@dataclass(slots=True)
class IrrigationResult:
    duration_min: float
    gallons_needed: float
    reason: str


def _soil_volume_liters(area_sq_ft: float, root_depth_in: float) -> float:
    volume_ft3 = area_sq_ft * (root_depth_in / 12.0)
    return volume_ft3 * 28.3168


def compute_watering_duration(data: IrrigationInput) -> IrrigationResult:
    field_capacity = PLANT_FIELD_CAPACITY.get(data.plant_type, 60.0)
    deficit_pct = max(field_capacity - data.moisture_pct, 0.0)
    soil_volume_l = _soil_volume_liters(data.area_sq_ft, data.root_depth_in)
    liters_needed = (deficit_pct / 100.0) * soil_volume_l

    et0_factor = 1.15 if data.et0_in_day >= 0.18 else 1.0
    rain_factor = 0.0 if data.forecast_rain_in >= 0.25 else max(1.0 - (data.forecast_rain_in / 0.25), 0.2)
    liters_adjusted = liters_needed * et0_factor * rain_factor

    duration = 0.0 if data.flow_rate_l_min <= 0 else liters_adjusted / data.flow_rate_l_min
    # Safety clamp to avoid unstable schedules from bad inputs.
    duration = min(max(duration, 0.0), 60.0)

    gallons = liters_adjusted * 0.264172
    reason = "skip_due_to_rain" if duration == 0 else "irrigate_by_deficit"
    return IrrigationResult(duration_min=round(duration, 2), gallons_needed=round(gallons, 2), reason=reason)
