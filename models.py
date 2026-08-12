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
    assessed_level: str = "junior"   # "fresher", "junior", "mid", "senior" — set by AI eval
    skill_assessments: List[SkillAssessment] = []
    analysis: StrengthWeaknessAnalysis
    course_recommendations: List[CourseRecommendation] = []
    interview_summary: str
    role_match_percentage: float = 0.0   # How well candidate matches their desired role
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
    listing_type: str = "job"   # "job" or "internship"


class FinalAssessment(BaseModel):
    interview_result: InterviewResult
    job_recommendations: List[JobRecommendation] = []
    career_path_suggestions: List[str] = []


# ── Future Enhancement: Course Gap Model ─────────────────────────────────────
# TODO (Phase 2): CourseGeneratorCrew
#
# The idea: after the interview evaluation, we have a list of "weak_skills" with
# evidence of where the candidate fell short. A dedicated CourseGeneratorCrew
# will consume these gaps and produce a personalised learning roadmap per skill.
#
# Design sketch:
#   - SkillGap stores one weak skill, why it matters for the target role, and
#     a suggested resource type (video, book, hands-on project).
#   - CourseGeneratorCrew takes List[SkillGap] + target_role and kicks off
#     agents that search curated resources (YouTube, Coursera, GitHub repos)
#     and assembles a week-by-week study plan.
#   - The plan is returned as a structured LearningRoadmap object and shown
#     to the user alongside job recommendations.
#
# This intentionally decouples job matching (done now) from learning path
# generation (done in the future) so both can evolve independently.

class SkillGap(BaseModel):
    """Represents a skill the candidate is weak in relative to their target role."""
    skill_name: str
    current_level: str          # "none", "beginner", "intermediate"
    required_level: str         # level needed for their target role
    importance_for_role: str    # "critical", "important", "nice-to-have"
    evidence: List[str] = []    # specific interview answers that showed the gap
    # TODO: add suggested_resource_type: str in Phase 2
