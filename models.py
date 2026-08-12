from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from datetime import datetime


class CandidateProfile(BaseModel):
    name: str
    email: str
    resume_text: Optional[str] = None
    github_url: Optional[str] = None
    experience_years: float = 0
    skills: List[str] = []
    target_role: str
    additional_info: Optional[str] = None


class InterviewQuestion(BaseModel):
    question: str
    category: str
    difficulty: str


class InterviewResponse(BaseModel):
    question_id: str
    answer: str
    confidence: int = Field(default=5, ge=1, le=10)


class SkillAssessment(BaseModel):
    skill_name: str
    percentage: float = Field(ge=0, le=100)
    strength_level: str  # "expert", "advanced", "intermediate", "beginner", "novice"
    evidence: List[str] = []


class StrengthWeaknessAnalysis(BaseModel):
    strengths: List[str] = []
    weaknesses: List[str] = []
    improvement_areas: List[str] = []


class CourseRecommendation(BaseModel):
    title: str
    description: str
    duration_weeks: int
    topics: List[str] = []
    resources: List[str] = []
    priority: str  # "high", "medium", "low"


class InterviewResult(BaseModel):
    candidate_name: str
    target_role: str
    overall_score: float
    skill_assessments: List[SkillAssessment] = []
    analysis: StrengthWeaknessAnalysis
    course_recommendations: List[CourseRecommendation] = []
    interview_summary: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class JobRecommendation(BaseModel):
    job_title: str
    company: str
    description: str
    required_skills: List[str]
    match_percentage: float
    salary_range: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None


class FinalAssessment(BaseModel):
    interview_result: InterviewResult
    job_recommendations: List[JobRecommendation] = []
    career_path_suggestions: List[str] = []
