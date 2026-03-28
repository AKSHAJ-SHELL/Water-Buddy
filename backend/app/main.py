from fastapi import FastAPI

from app.api.routes import automation, health, knowledge, onboarding, readings, schedule, stats
from app.core.config import settings
from app.data.database import create_db_and_tables


def create_app() -> FastAPI:
    app = FastAPI(
        title="Garden Grower API",
        version="1.0.0",
        description="Local-first smart irrigation backend",
    )
    app.include_router(health.router, prefix="/api", tags=["health"])
    app.include_router(readings.router, prefix="/api", tags=["readings"])
    app.include_router(onboarding.router, prefix="/api", tags=["onboarding"])
    app.include_router(schedule.router, prefix="/api", tags=["schedule"])
    app.include_router(stats.router, prefix="/api", tags=["stats"])
    app.include_router(knowledge.router, prefix="/api", tags=["knowledge"])
    app.include_router(automation.router, prefix="/api", tags=["automation"])

    @app.on_event("startup")
    def startup_event() -> None:
        create_db_and_tables()

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.api_host, port=settings.api_port, reload=True)
