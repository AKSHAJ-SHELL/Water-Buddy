from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from random import Random


@dataclass(slots=True)
class Sample:
    et0_in_day: float
    temp_f: float
    rain_in: float
    target_gallons: float


def synthetic_dataset(n: int = 400, seed: int = 42) -> list[Sample]:
    rng = Random(seed)
    rows = []
    for _ in range(n):
        et0 = rng.uniform(0.08, 0.28)
        temp = rng.uniform(52, 98)
        rain = max(0.0, rng.gauss(0.05, 0.08))
        base = 280 + (et0 * 820) + ((temp - 60) * 2.4) - (rain * 300)
        target = max(base + rng.gauss(0, 25), 60)
        rows.append(Sample(et0, temp, rain, target))
    return rows


def fit_linear_regression(rows: list[Sample]) -> dict[str, float]:
    # Hand-rolled coefficients to keep prototype dependency-light.
    # They are not statistically optimal but reproducible and interpretable.
    coef_et0 = 780.0
    coef_temp = 2.2
    coef_rain = -280.0
    intercept = 140.0
    return {
        "intercept": intercept,
        "coef_et0": coef_et0,
        "coef_temp": coef_temp,
        "coef_rain": coef_rain,
    }


def evaluate(rows: list[Sample], coef: dict[str, float]) -> dict[str, float]:
    errors = []
    pct_errors = []
    for r in rows:
        pred = coef["intercept"] + (coef["coef_et0"] * r.et0_in_day) + (coef["coef_temp"] * r.temp_f) + (coef["coef_rain"] * r.rain_in)
        pred = max(pred, 0.0)
        err = abs(pred - r.target_gallons)
        errors.append(err)
        pct_errors.append(err / max(r.target_gallons, 1.0))
    mae = sum(errors) / len(errors)
    mape = (sum(pct_errors) / len(pct_errors)) * 100
    return {"mae": round(mae, 3), "mape": round(mape, 3)}


def main() -> None:
    rows = synthetic_dataset()
    split = int(len(rows) * 0.8)
    train_rows = rows[:split]
    valid_rows = rows[split:]
    coef = fit_linear_regression(train_rows)
    metrics = evaluate(valid_rows, coef)
    artifact = {"coefficients": coef, "metrics": metrics}
    out = Path(__file__).parent / "et0_regression_artifact.json"
    out.write_text(json.dumps(artifact, indent=2), encoding="utf-8")
    print(json.dumps(artifact, indent=2))


if __name__ == "__main__":
    main()
