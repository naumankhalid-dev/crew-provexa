from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-flash-latest"

    GROQ_API_KEY: Optional[str] = None
    GROQ_API_KEYS: Optional[str] = None
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"

    GITHUB_TOKEN: Optional[str] = None
    JOB_API_KEY: Optional[str] = None
    ADZUNA_APP_ID: Optional[str] = None

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./provexa_db.sqlite3"

    # Email & Auth
    MAIL_USERNAME: str = "mohib.pieces23febuary@gmail.com"
    MAIL_PASSWORD: str = "ndvc gmjb voer rbhg"
    MAIL_FROM: str = "mohib.pieces23febuary@gmail.com"
    JWT_SECRET: str = "provexa_secure_jwt_secret_key_2026"

    # Redis
    REDIS_URL: str = "redis://:redis_pass@localhost:6379/0"

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore",
    }


settings = Settings()

