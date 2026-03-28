from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from app.core.config import settings

SQLALCHEMY_DATABASE_URL = f"sqlite:///{settings.sqlite_path}"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def create_db_and_tables() -> None:
    from app.data import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    _run_dev_sqlite_migrations()


def _run_dev_sqlite_migrations() -> None:
    # Lightweight migration guard for local SQLite usage.
    with engine.begin() as conn:
        table_cols = conn.execute(text("PRAGMA table_info(zones)")).fetchall()
        existing = {row[1] for row in table_cols}
        if "home_assistant_entity_id" not in existing:
            conn.execute(text("ALTER TABLE zones ADD COLUMN home_assistant_entity_id VARCHAR"))


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
