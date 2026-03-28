from app.domain.sensor_quality import evaluate_sensor_quality


def test_sensor_quality_filters_large_jump() -> None:
    result = evaluate_sensor_quality(95.0, [15.0, 16.0, 14.0], max_jump_pct=20.0)
    assert result.quality_flag == "jump_filtered"
    assert result.normalized_moisture_pct == 14.0


def test_sensor_quality_smooths_normal_data() -> None:
    result = evaluate_sensor_quality(41.0, [40.0, 39.0, 40.0], max_jump_pct=20.0)
    assert result.quality_flag == "ok"
    assert 39.0 <= result.normalized_moisture_pct <= 41.0
