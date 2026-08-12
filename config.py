from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-flash-latest"

    NVIDIA_API_KEY: Optional[str] = None
    NVIDIA_MODEL: str = "meta/llama-3.1-70b-instruct"
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"

    GITHUB_TOKEN: Optional[str] = None
    JOB_API_KEY: Optional[str] = None
    ADZUNA_APP_ID: Optional[str] = None

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://crewai:crewai_pass@localhost:5432/crewai_db"

    # Redis
    REDIS_URL: str = "redis://:redis_pass@localhost:6379/0"

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore",
    }


settings = Settings()
