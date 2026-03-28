from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.data.models import UserProfile, WateringEvent, WeeklyStat, Zone


def current_week_start() -> date:
    today = date.today()
    return today - timedelta(days=today.weekday())


def compute_weekly_stats(db: Session) -> WeeklyStat:
    week_start = current_week_start()
    week_end = week_start + timedelta(days=7)
    profile = db.scalar(select(UserProfile).order_by(UserProfile.id.desc()))
    rate = 0.007 if not profile else profile.water_rate_per_gallon

    actual_gal = (
        db.scalar(
            select(func.coalesce(func.sum(WateringEvent.gallons_est), 0.0)).where(
                and_(WateringEvent.timestamp >= week_start, WateringEvent.timestamp < week_end)
            )
        )
        or 0.0
    )
    baseline = 500.0
    saved_gal = max(baseline - actual_gal, 0.0)
    saved_pct = 0.0 if baseline == 0 else (saved_gal / baseline) * 100
    saved_usd = saved_gal * rate

    row = db.scalar(select(WeeklyStat).where(WeeklyStat.week_start == week_start))
    if not row:
        row = WeeklyStat(week_start=week_start)
        db.add(row)
    row.baseline_gal = round(baseline, 2)
    row.actual_gal = round(actual_gal, 2)
    row.saved_gal = round(saved_gal, 2)
    row.saved_pct = round(saved_pct, 2)
    row.saved_usd = round(saved_usd, 2)
    db.commit()
    db.refresh(row)
    return row


def weekly_zone_breakdown(db: Session) -> dict[str, float]:
    week_start = current_week_start()
    week_end = week_start + timedelta(days=7)
    rows = db.execute(
        select(Zone.zone_label, func.coalesce(func.sum(WateringEvent.gallons_est), 0.0))
        .join(WateringEvent, Zone.id == WateringEvent.zone_id)
        .where(and_(WateringEvent.timestamp >= week_start, WateringEvent.timestamp < week_end))
        .group_by(Zone.zone_label)
    ).all()
    breakdown = defaultdict(float)
    for zone, gallons in rows:
        breakdown[zone] += float(gallons)
    return {k: round(v, 2) for k, v in breakdown.items()}
