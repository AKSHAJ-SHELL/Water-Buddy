from dataclasses import dataclass


@dataclass(slots=True)
class QualityResult:
    quality_flag: str
    normalized_moisture_pct: float


def evaluate_sensor_quality(
    moisture_pct: float,
    recent_values: list[float],
    max_jump_pct: float = 40.0,
) -> QualityResult:
    normalized = min(max(moisture_pct, 0.0), 100.0)
    if not recent_values:
        return QualityResult(quality_flag="ok", normalized_moisture_pct=normalized)

    latest = recent_values[-1]
    jump = abs(normalized - latest)
    if jump > max_jump_pct:
        return QualityResult(quality_flag="jump_filtered", normalized_moisture_pct=latest)

    smooth_window = (recent_values + [normalized])[-3:]
    smoothed = sum(smooth_window) / len(smooth_window)
    return QualityResult(quality_flag="ok", normalized_moisture_pct=smoothed)
