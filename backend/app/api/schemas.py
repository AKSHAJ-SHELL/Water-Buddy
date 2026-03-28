from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field


class SensorReadingIn(BaseModel):
    sensor_id: str = Field(min_length=3)
    moisture_pct: float = Field(ge=0, le=100)
    timestamp: datetime
    zone_label: str = Field(min_length=2)
    battery_pct: int = Field(default=100, ge=0, le=100)


class SensorReadingOut(BaseModel):
    sensor_id: str
    zone_label: str
    moisture_pct: float
    battery_pct: int
    quality_flag: str
    timestamp: datetime


class OnboardingIn(BaseModel):
    zip_code: str
    monthly_bill_usd: float = Field(gt=0)
    outdoor_bill_pct: float = Field(default=40, ge=1, le=100)
    water_rate_per_gallon: float = Field(default=0.007, gt=0)


class ZoneConfigIn(BaseModel):
    sensor_id: str
    zone_label: str
    plant_type: Literal["grass", "shrubs", "veggies", "flowers", "pots"] = "grass"
    area_sq_ft: float = Field(default=50, gt=0)
    root_depth_in: float = Field(default=6, gt=0)
    flow_rate_l_min: float = Field(default=7.6, gt=0)
    home_assistant_entity_id: str | None = None


class ZoneStatusOut(BaseModel):
    sensor_id: str
    zone_label: str
    plant_type: str
    area_sq_ft: float
    root_depth_in: float
    flow_rate_l_min: float
    home_assistant_entity_id: str | None = None
    latest_moisture_pct: float | None = None
    latest_battery_pct: int | None = None
    latest_timestamp: datetime | None = None


class ScheduleItem(BaseModel):
    zone: str
    day: str
    duration_min: float
    reason: str


class WeeklyScheduleOut(BaseModel):
    schedule: list[ScheduleItem]
    weekly_gallons_needed: float
    estimated_savings_vs_baseline: float
    llm_used: bool
    llm_fallback_used: bool


class WeeklyStatsOut(BaseModel):
    week_start: date
    baseline_gal: float
    actual_gal: float
    saved_gal: float
    saved_pct: float
    saved_usd: float
    skipped_events: int
    skipped_days: list[str]
    zone_breakdown: dict[str, float]


class RecommendationContextOut(BaseModel):
    generated_at: datetime
    weather_source: str
    et0_in_day: float
    precip_forecast_in: float
    zone_moisture: dict[str, float]
    deterministic_schedule: list[ScheduleItem]
    llm_schedule: list[ScheduleItem]
    llm_used: bool
    llm_fallback_used: bool
    warnings: list[str]


class KnowledgeIngestIn(BaseModel):
    source_id: str = Field(min_length=3)
    title: str = Field(min_length=3)
    url: str | None = None
    raw_text: str = Field(min_length=20)


class KnowledgeIngestOut(BaseModel):
    source_id: str
    chunks_added: int
    total_chunks: int


class KnowledgeQueryIn(BaseModel):
    query: str = Field(min_length=3)
    top_k: int = Field(default=5, ge=1, le=20)


class KnowledgeCitation(BaseModel):
    source_id: str
    title: str
    url: str | None = None
    score: float
    snippet: str


class KnowledgeQueryOut(BaseModel):
    answer: str
    citations: list[KnowledgeCitation]


class ActuationRequestIn(BaseModel):
    zone_label: str = Field(min_length=2)
    duration_min: float = Field(gt=0, le=60)
    dry_run: bool = True


class ActuationRequestOut(BaseModel):
    status: Literal["dry_run", "sent", "blocked"]
    reason: str
    zone_label: str
    duration_min: float
    command_payload: dict
