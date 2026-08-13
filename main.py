from dotenv import load_dotenv
import os
load_dotenv()

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import aiofiles
import json
from datetime import datetime

from models import (
    CandidateProfile, InterviewQuestion, InterviewResponse, 
    InterviewResult, JobRecommendation, FinalAssessment
)
from interview_system import InterviewSystem
from job_service import JobRecommendationService
from utils import parse_crew_result
from database import (
    init_db, get_db, User, CandidateProfileModel, CapabilityModel, 
    AssessmentResultModel, UserCourseModel
)
from auth_service import signup_user, login_user, verify_2fa_otp, resend_2fa_otp, decode_access_token
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel, EmailStr


app = FastAPI(
    title="AI Interview & Assessment System API",
    description="Multi-agent interview system powered by CrewAI with Profile Classification, Targeted Learning & ATS CV Injection",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
interview_system = InterviewSystem()
job_service = JobRecommendationService()

# Create uploads directory
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


async def get_current_user_and_id(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    if not authorization:
        return None, None
    try:
        parts = authorization.split()
        token = parts[1] if len(parts) > 1 else parts[0]
        payload = decode_access_token(token)
        if not payload or 'sub' not in payload:
            return None, None
        user_id = payload['sub']
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalars().first()
        return user, user_id
    except Exception:
        return None, None


@app.get("/api/v1/profile/me")
async def get_my_profile(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    """
    Fetch the authenticated user's real candidate profile and capability matrix from NeonDB.
    Returns clean user-specific template for new candidates.
    """
    user, user_id = await get_current_user_and_id(authorization, db)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication token required.")
    
    prof_res = await db.execute(select(CandidateProfileModel).where(CandidateProfileModel.user_id == user_id))
    profile = prof_res.scalars().first()
    
    cap_res = await db.execute(select(CapabilityModel).where(CapabilityModel.user_id == user_id))
    capabilities = cap_res.scalars().all()
    
    if not profile:
        return {
            "status": "success",
            "is_new_user": True,
            "candidate": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "target_role": "",
                "experience_years": 0.0,
                "skills": [],
                "github_url": "",
                "linkedin_url": "",
                "portfolio_url": ""
            },
            "capabilities": []
        }
    
    skills_list = safe_parse_list(profile.skills_json)
    
    caps_output = [
        {
            "skill_name": c.skill_name,
            "status": c.status,
            "score": c.score,
            "evidence_count": c.evidence_count
        }
        for c in capabilities
    ]
    
    return {
        "status": "success",
        "is_new_user": False,
        "candidate": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "target_role": profile.target_role or "",
            "experience_years": profile.experience_years or 0.0,
            "skills": skills_list,
            "github_url": profile.github_url or "",
            "linkedin_url": profile.linkedin_url or "",
            "portfolio_url": profile.portfolio_url or ""
        },
        "capabilities": caps_output,
        "readiness_score": profile.readiness_score
    }


class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Verify2FARequest(BaseModel):
    email: EmailStr
    otp_code: str

class ResendOTPRequest(BaseModel):
    email: EmailStr

class JobRecommendRequest(BaseModel):
    interview_result: dict
    location: Optional[str] = None
    limit: int = 5


def safe_parse_list(value: Optional[str]) -> list:
    """Parse a skills/tags string into a list.
    Accepts: JSON array '["a","b"]', comma-separated 'a,b', or empty/None."""
    if not value or not value.strip():
        return []
    text = value.strip()
    if text.startswith("["):
        try:
            result = json.loads(text)
            return result if isinstance(result, list) else []
        except json.JSONDecodeError:
            pass
    # Fallback: treat as comma-separated
    return [s.strip() for s in text.split(",") if s.strip()]


def safe_parse_json(value: str) -> any:
    """Parse a JSON string, raising HTTPException(422) with a clear message on failure."""
    if not value or not value.strip():
        raise HTTPException(status_code=422, detail="'responses' field is required and must be valid JSON")
    try:
        return json.loads(value)
    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid JSON in 'responses': {exc}"
        )


@app.on_event("startup")
async def startup_event():
    await init_db()


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AI Interview & Assessment System",
        "version": "1.0.0"
    }


# --- AUTHENTICATION & 2FA ENDPOINTS ---
@app.post("/api/v1/auth/signup")
async def api_signup(req: SignupRequest, db: AsyncSession = Depends(get_db)):
    try:
        return await signup_user(db, req.name, req.email, req.password)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/auth/login")
async def api_login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    try:
        return await login_user(db, req.email, req.password)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/auth/verify-2fa")
async def api_verify_2fa(req: Verify2FARequest, db: AsyncSession = Depends(get_db)):
    try:
        return await verify_2fa_otp(db, req.email, req.otp_code)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/auth/resend-otp")
async def api_resend_otp(req: ResendOTPRequest, db: AsyncSession = Depends(get_db)):
    try:
        return await resend_2fa_otp(db, req.email)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/profile/analyze")
async def analyze_profile(
    name: str = Form(...),
    email: str = Form(...),
    target_role: str = Form(...),
    experience_years: float = Form(0.0),
    github_url: Optional[str] = Form(None),
    linkedin_url: Optional[str] = Form(None),
    portfolio_url: Optional[str] = Form(None),
    additional_info: Optional[str] = Form(None),
    resume: Optional[UploadFile] = None,
    skills: Optional[str] = Form(None),
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Analyze candidate profile (resume + GitHub + LinkedIn + Portfolio) using ProfileAnalysisCrew.
    Returns domain classification, extracted skills, and comprehensive profile context.
    Persists candidate profile and capability matrix to NeonDB per user.
    """
    try:
        # Handle resume upload
        resume_text = None
        if resume:
            file_path = os.path.join(UPLOAD_DIR, f"{datetime.now().timestamp()}_{resume.filename}")
            async with aiofiles.open(file_path, 'wb') as f:
                content = await resume.read()
                await f.write(content)
            resume_text = file_path
        
        # Parse skills if provided
        skills_list = safe_parse_list(skills)
        
        # Create candidate profile
        candidate = CandidateProfile(
            name=name,
            email=email,
            target_role=target_role,
            experience_years=experience_years,
            github_url=github_url,
            linkedin_url=linkedin_url,
            portfolio_url=portfolio_url,
            additional_info=additional_info,
            resume_text=resume_text,
            skills=skills_list
        )

        # Prepare profile using ProfileAnalysisCrew
        profile_context = await interview_system.prepare_candidate_profile(candidate)

        # Build capability matrix
        all_skills_extracted = profile_context.get("all_skills", skills_list)
        readiness_val = float(profile_context.get("interview_readiness", 70.0))
        
        # Persist to NeonDB if user is authenticated
        user, user_id = await get_current_user_and_id(authorization, db)
        if user_id:
            # Update/Create CandidateProfileModel
            p_res = await db.execute(select(CandidateProfileModel).where(CandidateProfileModel.user_id == user_id))
            prof = p_res.scalars().first()
            if not prof:
                prof = CandidateProfileModel(
                    user_id=user_id,
                    target_role=target_role,
                    experience_years=experience_years,
                    skills_json=json.dumps(all_skills_extracted),
                    github_url=github_url or "",
                    linkedin_url=linkedin_url or "",
                    portfolio_url=portfolio_url or "",
                    resume_text=resume_text or "",
                    primary_domain=profile_context.get("primary_domain", ""),
                    readiness_score=readiness_val
                )
                db.add(prof)
            else:
                prof.target_role = target_role
                prof.experience_years = experience_years
                prof.skills_json = json.dumps(all_skills_extracted)
                if github_url: prof.github_url = github_url
                if linkedin_url: prof.linkedin_url = linkedin_url
                if portfolio_url: prof.portfolio_url = portfolio_url
                if resume_text: prof.resume_text = resume_text
                prof.primary_domain = profile_context.get("primary_domain", prof.primary_domain)
                prof.readiness_score = readiness_val

            # Delete old capability rows & replace with fresh evidence capabilities
            old_caps = await db.execute(select(CapabilityModel).where(CapabilityModel.user_id == user_id))
            for old_c in old_caps.scalars().all():
                await db.delete(old_c)

            strengths = profile_context.get("technical_strengths", [])
            weaknesses = profile_context.get("potential_weaknesses", [])

            for s_name in all_skills_extracted[:8]:
                is_weak = any(w.lower() in s_name.lower() or s_name.lower() in w.lower() for w in weaknesses)
                is_strong = any(st.lower() in s_name.lower() or s_name.lower() in st.lower() for st in strengths)
                
                c_status = "GAP" if is_weak else "STRONG" if is_strong else "DEMONSTRATED"
                c_score = 35.0 if is_weak else 90.0 if is_strong else 78.0
                
                db.add(CapabilityModel(
                    user_id=user_id,
                    skill_name=s_name,
                    status=c_status,
                    score=c_score,
                    evidence_count=4 if is_strong else 1 if is_weak else 2
                ))

            await db.commit()

        # Build capability matrix for response
        caps_for_resp = []
        c_res = await db.execute(select(CapabilityModel).where(CapabilityModel.user_id == user_id)) if user_id else None
        if c_res:
            for c in c_res.scalars().all():
                caps_for_resp.append({
                    "skill_name": c.skill_name,
                    "status": c.status,
                    "score": c.score,
                    "evidence_count": c.evidence_count
                })

        return {
            "status": "success",
            "capabilities": caps_for_resp,
            "profile_context": {
                "name": profile_context.get("name"),
                "primary_domain": profile_context.get("primary_domain"),
                "secondary_domains": profile_context.get("secondary_domains"),
                "domain_confidence": profile_context.get("domain_confidence"),
                "all_skills": profile_context.get("all_skills"),
                "skill_clusters": profile_context.get("skill_clusters"),
                "technical_strengths": profile_context.get("technical_strengths"),
                "potential_weaknesses": profile_context.get("potential_weaknesses"),
                "interview_readiness": profile_context.get("interview_readiness"),
                "recommended_interview_depth": profile_context.get("recommended_interview_depth"),
                "candidate_summary": profile_context.get("candidate_summary"),
                "profile_context": profile_context.get("profile_context")
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/interview/questions")
async def generate_interview_questions(
    name: str = Form(...),
    email: str = Form(...),
    target_role: str = Form(...),
    experience_years: float = Form(0.0),
    github_url: Optional[str] = Form(None),
    additional_info: Optional[str] = Form(None),
    resume: Optional[UploadFile] = None,
    skills: Optional[str] = Form(None),
    num_questions: int = Form(10)
):
    """
    Generate interview questions based on candidate profile.
    Returns a list of questions with categories and difficulty levels.
    """
    try:
        # Handle resume upload
        resume_text = None
        if resume:
            file_path = os.path.join(UPLOAD_DIR, f"{datetime.now().timestamp()}_{resume.filename}")
            async with aiofiles.open(file_path, 'wb') as f:
                content = await resume.read()
                await f.write(content)
            resume_text = file_path
        
        # Parse skills if provided
        skills_list = safe_parse_list(skills)
        
        # Create candidate profile
        candidate = CandidateProfile(
            name=name,
            email=email,
            target_role=target_role,
            experience_years=experience_years,
            github_url=github_url,
            additional_info=additional_info,
            resume_text=resume_text,
            skills=skills_list
        )
        
        # Prepare profile context using ProfileAnalysisCrew and generate questions using InterviewCrew
        profile_context = await interview_system.prepare_candidate_profile(candidate)
        questions = await interview_system.generate_interview_questions(profile_context, num_questions)
        
        return {
            "status": "success",
            "questions": [
                {
                    "id": str(i),
                    "question": q.question,
                    "category": q.category,
                    "difficulty": q.difficulty
                }
                for i, q in enumerate(questions)
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/interview/evaluate")
async def evaluate_interview(
    name: str = Form(...),
    email: str = Form(...),
    target_role: str = Form(...),
    experience_years: float = Form(0.0),
    github_url: Optional[str] = Form(None),
    additional_info: Optional[str] = Form(None),
    resume: Optional[UploadFile] = None,
    skills: Optional[str] = Form(None),
    responses: str = Form(...)  # JSON string of interview responses
):
    """
    Evaluate interview responses and generate comprehensive assessment.
    Returns skill assessments with percentages, strengths, weaknesses, and course recommendations.
    """
    try:
        # Handle resume upload
        resume_text = None
        if resume:
            file_path = os.path.join(UPLOAD_DIR, f"{datetime.now().timestamp()}_{resume.filename}")
            async with aiofiles.open(file_path, 'wb') as f:
                content = await resume.read()
                await f.write(content)
            resume_text = file_path
        
        # Parse skills and responses
        skills_list = safe_parse_list(skills)
        responses_data = safe_parse_json(responses)
        
        # Create candidate profile
        candidate = CandidateProfile(
            name=name,
            email=email,
            target_role=target_role,
            experience_years=experience_years,
            github_url=github_url,
            additional_info=additional_info,
            resume_text=resume_text,
            skills=skills_list
        )
        
        # Prepare profile context using ProfileAnalysisCrew
        profile_context = await interview_system.prepare_candidate_profile(candidate)
        
        # Recreate questions and responses (in production, store questions from previous step)
        # For now, we'll use the responses directly
        questions = [
            InterviewQuestion(
                question=r.get("question", ""),
                category=r.get("category", "general"),
                difficulty=r.get("difficulty", "medium")
            )
            for r in responses_data
        ]
        
        interview_responses = [
            InterviewResponse(
                question_id=str(i),
                answer=r.get("answer", ""),
                confidence=r.get("confidence", 5)
            )
            for i, r in enumerate(responses_data)
        ]
        
        # Evaluate responses using InterviewCrew
        result = await interview_system.evaluate_interview_responses(
            profile_context, questions, interview_responses
        )
        
        return {
            "status": "success",
            "result": {
                "candidate_name": result.candidate_name,
                "target_role": result.target_role,
                "overall_score": result.overall_score,
                "skill_assessments": [
                    {
                        "skill_name": s.skill_name,
                        "percentage": s.percentage,
                        "strength_level": s.strength_level,
                        "evidence": s.evidence
                    }
                    for s in result.skill_assessments
                ],
                "analysis": {
                    "strengths": result.analysis.strengths,
                    "weaknesses": result.analysis.weaknesses,
                    "improvement_areas": result.analysis.improvement_areas
                },
                "course_recommendations": [
                    {
                        "title": c.title,
                        "description": c.description,
                        "duration_weeks": c.duration_weeks,
                        "topics": c.topics,
                        "resources": c.resources,
                        "priority": c.priority
                    }
                    for c in result.course_recommendations
                ],
                "interview_summary": result.interview_summary,
                "timestamp": result.timestamp.isoformat()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/jobs/recommend")
async def recommend_jobs(request: JobRecommendRequest):
    """
    Recommend jobs based on interview assessment.
    Calls external job API or generates mock recommendations.
    """
    try:
        interview_result = request.interview_result
        location = request.location
        limit = request.limit

        # Convert dict to InterviewResult
        from models import InterviewResult, SkillAssessment, StrengthWeaknessAnalysis, CourseRecommendation
        
        skill_assessments = [
            SkillAssessment(**s) for s in interview_result.get("skill_assessments", [])
        ]
        
        analysis = StrengthWeaknessAnalysis(
            strengths=interview_result.get("analysis", {}).get("strengths", []),
            weaknesses=interview_result.get("analysis", {}).get("weaknesses", []),
            improvement_areas=interview_result.get("analysis", {}).get("improvement_areas", [])
        )
        
        course_recommendations = [
            CourseRecommendation(**c) for c in interview_result.get("course_recommendations", [])
        ]
        
        score_val = float(interview_result.get("overall_score", 80.0))
        computed_level = interview_result.get("assessed_level")
        if not computed_level:
            computed_level = "senior" if score_val >= 85 else "mid" if score_val >= 65 else "junior" if score_val >= 45 else "fresher"

        print(f"[JobRecommend] target_role={interview_result.get('target_role')!r}, score={score_val}, level={computed_level}")

        result = InterviewResult(
            candidate_name=interview_result.get("candidate_name") or "Candidate",
            target_role=interview_result.get("target_role") or "Software Engineer",
            overall_score=score_val,
            assessed_level=computed_level,
            role_match_percentage=float(interview_result.get("role_match_percentage", score_val)),
            skill_assessments=skill_assessments,
            analysis=analysis,
            course_recommendations=course_recommendations,
            interview_summary=interview_result.get("interview_summary", "")
        )
        
        # Get job recommendations
        jobs = await job_service.recommend_jobs(result, location, limit)
        
        return {
            "status": "success",
            "jobs": [
                {
                    "job_title": j.job_title,
                    "company": j.company,
                    "description": j.description,
                    "required_skills": j.required_skills,
                    "match_percentage": j.match_percentage,
                    "salary_range": j.salary_range,
                    "location": j.location,
                    "url": j.url
                }
                for j in jobs
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/assessment/complete")
async def complete_assessment(
    name: str = Form(...),
    email: str = Form(...),
    target_role: str = Form(...),
    experience_years: float = Form(0.0),
    github_url: Optional[str] = Form(None),
    additional_info: Optional[str] = Form(None),
    resume: Optional[UploadFile] = None,
    skills: Optional[str] = Form(None),
    responses: str = Form(...),
    location: Optional[str] = None,
    job_limit: int = 5
):
    """
    Complete end-to-end assessment:
    1. Analyze profile
    2. Evaluate interview responses
    3. Generate skill assessments
    4. Recommend courses
    5. Suggest jobs
    
    Returns comprehensive final assessment.
    """
    try:
        # Handle resume upload
        resume_text = None
        if resume:
            file_path = os.path.join(UPLOAD_DIR, f"{datetime.now().timestamp()}_{resume.filename}")
            async with aiofiles.open(file_path, 'wb') as f:
                content = await resume.read()
                await f.write(content)
            resume_text = file_path
        
        # Parse skills and responses
        skills_list = safe_parse_list(skills)
        responses_data = safe_parse_json(responses)
        
        # Create candidate profile
        candidate = CandidateProfile(
            name=name,
            email=email,
            target_role=target_role,
            experience_years=experience_years,
            github_url=github_url,
            additional_info=additional_info,
            resume_text=resume_text,
            skills=skills_list
        )
        
        # Prepare profile context using ProfileAnalysisCrew
        profile_context = await interview_system.prepare_candidate_profile(candidate)
        
        # Recreate questions and responses
        questions = [
            InterviewQuestion(
                question=r.get("question", ""),
                category=r.get("category", "general"),
                difficulty=r.get("difficulty", "medium")
            )
            for r in responses_data
        ]
        
        interview_responses = [
            InterviewResponse(
                question_id=str(i),
                answer=r.get("answer", ""),
                confidence=r.get("confidence", 5)
            )
            for i, r in enumerate(responses_data)
        ]
        
        # Evaluate interview using InterviewCrew
        interview_result = await interview_system.evaluate_interview_responses(
            profile_context, questions, interview_responses
        )
        
        # Get job recommendations
        jobs = await job_service.recommend_jobs(interview_result, location, job_limit)
        
        # Generate career path suggestions
        career_paths = []
        if interview_result.overall_score >= 80:
            career_paths.append(f"Senior {target_role}")
            career_paths.append(f"Tech Lead - {target_role}")
        elif interview_result.overall_score >= 60:
            career_paths.append(f"Mid-level {target_role}")
            career_paths.append(f"{target_role} Specialist")
        else:
            career_paths.append(f"Junior {target_role}")
            career_paths.append(f"{target_role} Intern")
        
        return {
            "status": "success",
            "assessment": {
                "interview_result": {
                    "candidate_name": interview_result.candidate_name,
                    "target_role": interview_result.target_role,
                    "overall_score": interview_result.overall_score,
                    "skill_assessments": [
                        {
                            "skill_name": s.skill_name,
                            "percentage": s.percentage,
                            "strength_level": s.strength_level,
                            "evidence": s.evidence
                        }
                        for s in interview_result.skill_assessments
                    ],
                    "analysis": {
                        "strengths": interview_result.analysis.strengths,
                        "weaknesses": interview_result.analysis.weaknesses,
                        "improvement_areas": interview_result.analysis.improvement_areas
                    },
                    "course_recommendations": [
                        {
                            "title": c.title,
                            "description": c.description,
                            "duration_weeks": c.duration_weeks,
                            "topics": c.topics,
                            "resources": c.resources,
                            "priority": c.priority
                        }
                        for c in interview_result.course_recommendations
                    ],
                    "interview_summary": interview_result.interview_summary
                },
                "job_recommendations": [
                    {
                        "job_title": j.job_title,
                        "company": j.company,
                        "description": j.description,
                        "required_skills": j.required_skills,
                        "match_percentage": j.match_percentage,
                        "salary_range": j.salary_range,
                        "location": j.location,
                        "url": j.url
                    }
                    for j in jobs
                ],
                "career_path_suggestions": career_paths
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/course/generate")
async def generate_targeted_course(
    target_role: str = Form(...),
    current_score: float = Form(50.0),
    weaknesses: Optional[str] = Form(None),
    improvement_areas: Optional[str] = Form(None)
):
    """
    Generate a targeted crash course using Strategic Learning Director & Technical Course Creator.
    Selects 2-3 priority skills and produces detailed modules with code examples & validation exercises.
    """
    try:
        weak_list = safe_parse_list(weaknesses)
        imp_list = safe_parse_list(improvement_areas)
        
        course = await interview_system.generate_targeted_course(
            target_role=target_role,
            current_score=current_score,
            weaknesses=weak_list,
            improvement_areas=imp_list
        )
        return {
            "status": "success",
            "course": course.dict()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/resume/inject-skills")
async def inject_skills_into_resume(
    resume_text: str = Form(...),
    newly_learned_skills: str = Form(...)
):
    """
    ATS Resume Optimizer endpoint:
    Injects newly mastered course skills seamlessly into the candidate's existing resume text.
    """
    try:
        skills_list = safe_parse_list(newly_learned_skills)
        result = await interview_system.optimize_resume(
            resume_text=resume_text,
            newly_learned_skills=skills_list
        )
        return {
            "status": "success",
            "result": result.dict()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
