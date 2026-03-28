from fastapi import APIRouter, Depends
from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.api.schemas import WeeklyStatsOut
from app.data.database import get_db
from app.data.models import WateringEvent
from app.domain.stats import compute_weekly_stats, current_week_start, weekly_zone_breakdown

router = APIRouter()


@router.get("/stats/weekly", response_model=WeeklyStatsOut)
def weekly_stats(db: Session = Depends(get_db)) -> WeeklyStatsOut:
    row = compute_weekly_stats(db)
    week_start = current_week_start()
    skipped = (
        db.scalar(
            select(func.count(WateringEvent.id)).where(
                and_(WateringEvent.timestamp >= week_start, WateringEvent.reason_code == "skip_due_to_rain")
            )
        )
        or 0
    )
    skipped_rows = db.scalars(
        select(WateringEvent.timestamp).where(
            and_(WateringEvent.timestamp >= week_start, WateringEvent.reason_code == "skip_due_to_rain")
        )
    ).all()
    skipped_days = sorted({row.date().isoformat() for row in skipped_rows if row is not None})
    return WeeklyStatsOut(
        week_start=row.week_start,
        baseline_gal=row.baseline_gal,
        actual_gal=row.actual_gal,
        saved_gal=row.saved_gal,
        saved_pct=row.saved_pct,
        saved_usd=row.saved_usd,
        skipped_events=int(skipped),
        skipped_days=skipped_days,
        zone_breakdown=weekly_zone_breakdown(db),
    )
