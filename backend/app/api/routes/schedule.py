from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import RecommendationContextOut, ScheduleItem, WeeklyScheduleOut
from app.data.database import get_db
from app.domain.recommendations import build_recommendation_payload

router = APIRouter()


@router.get("/schedule/weekly", response_model=WeeklyScheduleOut)
async def weekly_schedule(db: Session = Depends(get_db)) -> WeeklyScheduleOut:
    recommendation = await build_recommendation_payload(db)
    return WeeklyScheduleOut(
        schedule=recommendation["llm_schedule"],
        weekly_gallons_needed=recommendation["weekly_gallons_needed"],
        estimated_savings_vs_baseline=recommendation["estimated_savings_vs_baseline"],
        llm_used=recommendation["llm_used"],
        llm_fallback_used=recommendation["llm_fallback_used"],
    )


@router.post("/schedule/recompute", response_model=WeeklyScheduleOut)
async def recompute_schedule(db: Session = Depends(get_db)) -> WeeklyScheduleOut:
    return await weekly_schedule(db)


@router.get("/recommendations/current", response_model=RecommendationContextOut)
async def current_recommendation_context(db: Session = Depends(get_db)) -> RecommendationContextOut:
    recommendation = await build_recommendation_payload(db)
    return RecommendationContextOut(
        generated_at=recommendation["generated_at"],
        weather_source=recommendation["weather_source"],
        et0_in_day=recommendation["et0_in_day"],
        precip_forecast_in=recommendation["precip_forecast_in"],
        zone_moisture=recommendation["zone_moisture"],
        deterministic_schedule=[ScheduleItem(**item) for item in recommendation["deterministic_schedule"]],
        llm_schedule=[ScheduleItem(**item) for item in recommendation["llm_schedule"]],
        llm_used=recommendation["llm_used"],
        llm_fallback_used=recommendation["llm_fallback_used"],
        warnings=recommendation["warnings"],
    )
