import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, Text, ForeignKey
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base, relationship
from config import settings

Base = declarative_base()

def get_now_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False)
    otp_code = Column(String(10), nullable=True)
    otp_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=get_now_utc)


class CandidateProfileModel(Base):
    __tablename__ = "candidate_profiles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, index=True, nullable=False)
    target_role = Column(String(255), nullable=True, default="")
    experience_years = Column(Float, default=0.0)
    skills_json = Column(Text, nullable=True, default="[]")
    github_url = Column(String(500), nullable=True, default="")
    linkedin_url = Column(String(500), nullable=True, default="")
    portfolio_url = Column(String(500), nullable=True, default="")
    resume_text = Column(Text, nullable=True, default="")
    primary_domain = Column(String(255), nullable=True, default="")
    readiness_score = Column(Float, default=70.0)
    updated_at = Column(DateTime, default=get_now_utc, onupdate=get_now_utc)


class CapabilityModel(Base):
    __tablename__ = "capabilities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), index=True, nullable=False)
    skill_name = Column(String(255), nullable=False)
    status = Column(String(50), nullable=False, default="SUPPORTED") # STRONG, DEMONSTRATED, SUPPORTED, GAP
    score = Column(Float, default=70.0)
    evidence_count = Column(Integer, default=1)
    created_at = Column(DateTime, default=get_now_utc)


class AssessmentResultModel(Base):
    __tablename__ = "assessment_results"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), index=True, nullable=False)
    overall_score = Column(Float, default=0.0)
    assessed_level = Column(String(50), default="Junior")
    role_match_percentage = Column(Float, default=0.0)
    verdict = Column(String(50), default="UPSKILL")
    analysis_json = Column(Text, nullable=True, default="{}")
    created_at = Column(DateTime, default=get_now_utc)


class UserCourseModel(Base):
    __tablename__ = "user_courses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), index=True, nullable=False)
    course_title = Column(String(255), nullable=False)
    target_role = Column(String(255), nullable=False)
    current_score = Column(Float, default=50.0)
    target_score = Column(Float, default=85.0)
    selected_priority_skills_json = Column(Text, nullable=True, default="[]")
    modules_json = Column(Text, nullable=True, default="[]")
    created_at = Column(DateTime, default=get_now_utc)


# Format Database URL for SQLAlchemy Async & Clean libpq query strings that break asyncpg
raw_url = getattr(settings, "DATABASE_URL", "sqlite+aiosqlite:///./provexa_db.sqlite3")

connect_args = {}
if "postgres" in raw_url:
    base_url = raw_url.split("?")[0] if "?" in raw_url else raw_url
    if base_url.startswith("postgres://"):
        db_url = base_url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif base_url.startswith("postgresql://") and not base_url.startswith("postgresql+asyncpg://"):
        db_url = base_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    else:
        db_url = base_url
    connect_args = {"ssl": "require"}
else:
    db_url = raw_url

engine = create_async_engine(db_url, connect_args=connect_args, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def init_db():
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        print("[Database] NeonDB / PostgreSQL schema & tables initialized successfully.")
    except Exception as e:
        print(f"[Database] Primary database connection warning ({e}) — fallback to local SQLite schema.")
        fallback_engine = create_async_engine("sqlite+aiosqlite:///./provexa_db.sqlite3", echo=False)
        async with fallback_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
