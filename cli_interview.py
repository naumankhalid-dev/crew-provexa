import asyncio
import json
import io
import sys

# Force UTF-8 stdout encoding on Windows
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
from typing import List, Dict
from models import CandidateProfile, InterviewQuestion, InterviewResponse
from interview_system import InterviewSystem
from job_service import JobRecommendationService

async def run_interactive_interview():
    print("=" * 60)
    print("🤖 AI INTERVIEW & ASSESSMENT SYSTEM - INTERACTIVE CLI")
    print("=" * 60)
    print()

    # 1. Gather Candidate Information
    name = input("Enter your full name: ").strip() or "Candidate"
    email = input("Enter your email: ").strip() or "candidate@example.com"
    target_role = input("Enter target role (e.g. Senior Backend Engineer): ").strip() or "Software Engineer"
    exp_str = input("Years of experience (e.g. 3.5): ").strip() or "3"
    try:
        experience_years = float(exp_str)
    except ValueError:
        experience_years = 3.0
    
    skills_raw = input("Enter your core skills (comma-separated, e.g., Python, FastAPI, Docker): ").strip()
    if skills_raw:
        skills = [s.strip() for s in skills_raw.split(",") if s.strip()]
    else:
        skills = ["Python", "Problem Solving"]

    github_url = input("GitHub Profile URL (optional): ").strip() or None
    additional_info = input("Additional notes/bio (optional): ").strip() or None

    candidate = CandidateProfile(
        name=name,
        email=email,
        target_role=target_role,
        experience_years=experience_years,
        github_url=github_url,
        additional_info=additional_info,
        skills=skills
    )

    print("\n------------------------------------------------------------")
    print("⏳ Step 1: Analyzing Candidate Profile with CrewAI...")
    print("------------------------------------------------------------")

    system = InterviewSystem()
    job_service = JobRecommendationService()

    try:
        profile_context = await system.prepare_candidate_profile(candidate)
        print(f"✅ Primary Domain Identified: {profile_context.get('primary_domain', 'General Tech')}")
        print(f"✅ Summary: {profile_context.get('candidate_summary', 'N/A')}")
    except Exception as e:
        print(f"⚠️ Profile analysis encountered an issue: {e}")
        profile_context = {
            "name": name,
            "primary_domain": target_role,
            "all_skills": skills,
            "experience_years": experience_years,
            "target_role": target_role,
            "recommended_interview_depth": "intermediate"
        }

    print("\n------------------------------------------------------------")
    print("⏳ Step 2: Generating Custom Technical Interview Questions...")
    print("------------------------------------------------------------")
    num_questions_input = input("How many questions would you like to answer? (Default: 3): ").strip()
    num_questions = int(num_questions_input) if num_questions_input.isdigit() else 3

    try:
        raw_questions = await system.generate_interview_questions(profile_context, num_questions=num_questions)
    except Exception as e:
        print(f"❌ Question generation error: {e}")
        return

    if not raw_questions:
        print("❌ No questions were generated. Exiting.")
        return

    print(f"\n🎉 {len(raw_questions)} questions generated! Let's start the interview.\n")

    responses: List[InterviewResponse] = []
    questions_list: List[InterviewQuestion] = []

    # 2. Conduct Interactive Q&A
    for idx, q in enumerate(raw_questions, 1):
        q_obj = InterviewQuestion(
            question=q.get("question", f"Question {idx}"),
            category=q.get("category", "General"),
            difficulty=q.get("difficulty", "medium")
        )
        questions_list.append(q_obj)

        print(f"\n------------------------------------------------------------")
        print(f"❓ Question {idx}/{len(raw_questions)} [{q_obj.category.upper()} - {q_obj.difficulty.upper()}]")
        print(f"👉 {q_obj.question}")
        print("------------------------------------------------------------")
        
        answer = input("Your Answer: ").strip()
        while not answer:
            answer = input("Please provide an answer (cannot be empty): ").strip()

        conf_str = input("Confidence level in your answer (1-10, Default: 8): ").strip()
        confidence = int(conf_str) if conf_str.isdigit() and 1 <= int(conf_str) <= 10 else 8

        responses.append(InterviewResponse(
            question_id=str(idx - 1),
            answer=answer,
            confidence=confidence
        ))

    print("\n------------------------------------------------------------")
    print("⏳ Step 3: Evaluating Interview Responses with CrewAI Evaluator...")
    print("------------------------------------------------------------")

    try:
        result = await system.evaluate_interview_responses(profile_context, questions_list, responses)
    except Exception as e:
        print(f"❌ Evaluation error: {e}")
        return

    # 3. Output Comprehensive Results
    print("\n" + "=" * 60)
    print("📊 INTERVIEW EVALUATION & RESULTS")
    print("=" * 60)
    print(f"👤 Candidate Name: {result.candidate_name}")
    print(f"🎯 Target Role:    {result.target_role}")
    print(f"🏆 Overall Score:   {result.overall_score} / 100")
    print("\n------------------------------------------------------------")
    print("💡 Skill Breakdown:")
    for s in result.skill_assessments:
        print(f"  • {s.skill_name}: {s.percentage}% ({s.strength_level})")

    print("\n------------------------------------------------------------")
    print("✅ Strengths:")
    for st in result.analysis.strengths:
        print(f"  • {st}")

    print("\n❌ Areas for Improvement:")
    for wk in result.analysis.weaknesses:
        print(f"  • {wk}")

    if result.course_recommendations:
        print("\n------------------------------------------------------------")
        print("📚 Recommended Learning Path:")
        for c in result.course_recommendations:
            print(f"  • [{c.priority.upper()}] {c.title} ({c.duration_weeks} weeks)")
            print(f"    Description: {c.description}")

    # 4. Fetch Job Recommendations
    print("\n------------------------------------------------------------")
    print("⏳ Step 4: Fetching Real Job Recommendations...")
    print("------------------------------------------------------------")
    try:
        jobs = await job_service.recommend_jobs(result, limit=3)
        if jobs:
            print("\n💼 Matched Job Openings:")
            for j in jobs:
                print(f"  • {j.job_title} at {j.company} (Match: {j.match_percentage}%)")
                print(f"    Location: {j.location or 'N/A'} | Salary: {j.salary_range or 'N/A'}")
                print(f"    URL: {j.url or 'N/A'}\n")
        else:
            print("No job matches found at this time.")
    except Exception as e:
        print(f"⚠️ Could not fetch job listings: {e}")

    print("=" * 60)
    print("✨ Interactive Interview Complete!")
    print("=" * 60)

if __name__ == "__main__":
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(run_interactive_interview())
