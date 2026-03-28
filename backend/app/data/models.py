from datetime import datetime

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.data.database import Base


class Zone(Base):
    __tablename__ = "zones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sensor_id: Mapped[str] = mapped_column(String, unique=True, index=True)
    zone_label: Mapped[str] = mapped_column(String)
    plant_type: Mapped[str] = mapped_column(String, default="grass")
    area_sq_ft: Mapped[float] = mapped_column(Float, default=50.0)
    root_depth_in: Mapped[float] = mapped_column(Float, default=6.0)
    flow_rate_l_min: Mapped[float] = mapped_column(Float, default=7.6)
    home_assistant_entity_id: Mapped[str | None] = mapped_column(String, nullable=True)

    readings: Mapped[list["SensorReading"]] = relationship(back_populates="zone")
    watering_events: Mapped[list["WateringEvent"]] = relationship(back_populates="zone")


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sensor_id: Mapped[str] = mapped_column(String, index=True)
    zone_id: Mapped[int] = mapped_column(ForeignKey("zones.id"))
    moisture_pct: Mapped[float] = mapped_column(Float)
    battery_pct: Mapped[int] = mapped_column(Integer, default=100)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    quality_flag: Mapped[str] = mapped_column(String, default="ok")

    zone: Mapped["Zone"] = relationship(back_populates="readings")


class WeatherDaily(Base):
    __tablename__ = "weather_daily"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    date: Mapped[datetime] = mapped_column(Date, index=True)
    et0_in_day: Mapped[float] = mapped_column(Float, default=0.15)
    precip_forecast_in: Mapped[float] = mapped_column(Float, default=0.0)
    precip_actual_in: Mapped[float] = mapped_column(Float, default=0.0)
    temp_f: Mapped[float] = mapped_column(Float, default=65.0)
    wind_mph: Mapped[float] = mapped_column(Float, default=5.0)
    source: Mapped[str] = mapped_column(String, default="fallback")


class WateringEvent(Base):
    __tablename__ = "watering_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    zone_id: Mapped[int] = mapped_column(ForeignKey("zones.id"))
    planned_min: Mapped[float] = mapped_column(Float, default=0.0)
    executed_min: Mapped[float] = mapped_column(Float, default=0.0)
    gallons_est: Mapped[float] = mapped_column(Float, default=0.0)
    reason_code: Mapped[str] = mapped_column(String, default="schedule")
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    zone: Mapped["Zone"] = relationship(back_populates="watering_events")


class UserProfile(Base):
    __tablename__ = "user_profile"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    zip_code: Mapped[str] = mapped_column(String, default="94607")
    monthly_bill_usd: Mapped[float] = mapped_column(Float, default=60.0)
    outdoor_bill_pct: Mapped[float] = mapped_column(Float, default=40.0)
    water_rate_per_gallon: Mapped[float] = mapped_column(Float, default=0.007)


class WeeklyStat(Base):
    __tablename__ = "weekly_stats"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    week_start: Mapped[datetime] = mapped_column(Date, index=True)
    baseline_gal: Mapped[float] = mapped_column(Float, default=500.0)
    actual_gal: Mapped[float] = mapped_column(Float, default=0.0)
    saved_gal: Mapped[float] = mapped_column(Float, default=0.0)
    saved_pct: Mapped[float] = mapped_column(Float, default=0.0)
    saved_usd: Mapped[float] = mapped_column(Float, default=0.0)
