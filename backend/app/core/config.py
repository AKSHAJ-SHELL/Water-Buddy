from functools import lru_cache
import os
from pathlib import Path

from pydantic import BaseModel


class Settings(BaseModel):
    api_host: str = os.getenv("API_HOST", "0.0.0.0")
    api_port: int = int(os.getenv("API_PORT", "8000"))
    base_dir: Path = Path(__file__).resolve().parents[2]
    data_dir: Path = base_dir / "data"
    sqlite_path: Path = data_dir / "garden_grower.db"
    cimis_base_url: str = os.getenv("CIMIS_BASE_URL", "https://et.water.ca.gov/api")
    openweather_base_url: str = os.getenv("OPENWEATHER_BASE_URL", "https://api.openweathermap.org/data/3.0")
    openweather_api_key: str = os.getenv("OPENWEATHER_API_KEY", "")
    cimis_api_key: str = os.getenv("CIMIS_API_KEY", "")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "llama3:8b")
    llm_timeout_seconds: float = float(os.getenv("LLM_TIMEOUT_SECONDS", "8.0"))
    home_assistant_url: str = os.getenv("HOME_ASSISTANT_URL", "")
    home_assistant_token: str = os.getenv("HOME_ASSISTANT_TOKEN", "")


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.data_dir.mkdir(parents=True, exist_ok=True)
    return settings


settings = get_settings()
