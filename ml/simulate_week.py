from __future__ import annotations

from dataclasses import dataclass
from random import Random


@dataclass(slots=True)
class DayResult:
    day: str
    baseline_gal: float
    actual_gal: float


def run_simulation(seed: int = 13) -> list[DayResult]:
    rng = Random(seed)
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    rows = []
    for day in days:
        baseline = rng.uniform(60, 85)
        rain = max(0.0, rng.gauss(0.05, 0.08))
        actual = max(baseline * (0.72 - (rain * 0.25)), 20)
        rows.append(DayResult(day, round(baseline, 2), round(actual, 2)))
    return rows


def main() -> None:
    rows = run_simulation()
    baseline_total = sum(r.baseline_gal for r in rows)
    actual_total = sum(r.actual_gal for r in rows)
    saved = baseline_total - actual_total
    saved_pct = (saved / baseline_total) * 100
    print("Weekly Replay")
    for row in rows:
        print(f"{row.day}: baseline={row.baseline_gal} actual={row.actual_gal}")
    print(f"Total baseline={baseline_total:.2f}")
    print(f"Total actual={actual_total:.2f}")
    print(f"Saved={saved:.2f} gallons ({saved_pct:.2f}%)")


if __name__ == "__main__":
    main()
