import httpx
from typing import List, Dict, Optional
from models import InterviewResult, JobRecommendation
from config import settings


class JobRecommendationService:
    def __init__(self):
        self.api_key = settings.JOB_API_KEY
        self.base_url = "https://api.adzuna.com/v1/api/jobs"  # Example using Adzuna API
        
    async def recommend_jobs(
        self, 
        
        interview_result: InterviewResult, 
        location: Optional[str] = None,
        limit: int = 5
    ) -> List[JobRecommendation]:
        """Recommend jobs based on interview assessment"""
        
        # Extract key skills from assessment
        top_skills = [
            skill.skill_name 
            for skill in interview_result.skill_assessments[:5]
        ]
        
        # Create search query
        query = " ".join(top_skills)
        if interview_result.target_role:
            query = f"{interview_result.target_role} {query}"
        
        # Try to fetch real job recommendations if API key is available
        if self.api_key:
            try:
                real_jobs = await self._fetch_jobs_from_api(query, location, limit)
                if real_jobs:
                    return real_jobs
            except Exception as e:
                print(f"Error fetching jobs from API: {e}")
        
        # Fallback to mock recommendations
        return self._generate_mock_recommendations(interview_result, location, limit)
    
    async def _fetch_jobs_from_api(
        self, 
        query: str, 
        location: Optional[str], 
        limit: int
    ) -> Optional[List[JobRecommendation]]:
        """Fetch jobs from external API (example using Adzuna)"""
        # This is a placeholder - implement based on your chosen job API
        # Adzuna, Reed, Indeed, or other job board APIs
        
        params = {
            "app_id": "your_app_id",
            "app_key": self.api_key,
            "what": query,
            "where": location or "remote",
            "content-type": "application/json",
            "limit": limit
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(self.base_url, params=params)
            
            if response.status_code == 200:
                data = response.json()
                return self._parse_api_response(data)
        
        return None
    
    def _parse_api_response(self, data: Dict) -> List[JobRecommendation]:
        """Parse job API response into JobRecommendation objects"""
        # Implement based on your chosen API's response format
        recommendations = []
        
        # Example parsing (adjust based on actual API)
        for job in data.get("results", []):
            recommendations.append(JobRecommendation(
                job_title=job.get("title", ""),
                company=job.get("company", {}).get("display_name", ""),
                description=job.get("description", ""),
                required_skills=job.get("tags", []),
                match_percentage=0.0,  # Calculate based on skill matching
                salary_range=job.get("salary_max", ""),
                location=job.get("location", {}).get("display_name", ""),
                url=job.get("redirect_url", "")
            ))
        
        return recommendations
    
    def _generate_mock_recommendations(
        self, 
        interview_result: InterviewResult, 
        location: Optional[str],
        limit: int
    ) -> List[JobRecommendation]:
        """Generate mock job recommendations based on assessment"""
        
        role = interview_result.target_role.lower()
        score = interview_result.overall_score
        
        # Define job templates based on role
        job_templates = {
            "backend engineer": [
                {
                    "title": "Senior Backend Engineer",
                    "company": "TechCorp Inc.",
                    "description": "Design and implement scalable backend services using modern technologies.",
                    "skills": ["API Design", "Database Management", "Cloud Services"]
                },
                {
                    "title": "Backend Developer",
                    "company": "InnovateTech",
                    "description": "Build robust backend systems and microservices architecture.",
                    "skills": ["Python", "Node.js", "SQL"]
                },
                {
                    "title": "Software Engineer - Backend",
                    "company": "DataDriven Co.",
                    "description": "Develop high-performance backend solutions for data-intensive applications.",
                    "skills": ["Java", "Spring Boot", "Kafka"]
                }
            ],
            "frontend engineer": [
                {
                    "title": "Senior Frontend Engineer",
                    "company": "WebSolutions Ltd.",
                    "description": "Create responsive and interactive user interfaces using modern frameworks.",
                    "skills": ["React", "TypeScript", "CSS"]
                },
                {
                    "title": "Frontend Developer",
                    "company": "UXFirst Agency",
                    "description": "Build pixel-perfect frontend experiences with focus on UX.",
                    "skills": ["Vue.js", "JavaScript", "SASS"]
                }
            ],
            "full stack developer": [
                {
                    "title": "Full Stack Developer",
                    "company": "StartupXYZ",
                    "description": "Work on both frontend and backend components of web applications.",
                    "skills": ["React", "Node.js", "PostgreSQL"]
                },
                {
                    "title": "Senior Full Stack Engineer",
                    "company": "EnterpriseTech",
                    "description": "Lead full stack development initiatives and mentor junior developers.",
                    "skills": ["Angular", ".NET", "Azure"]
                }
            ],
            "data scientist": [
                {
                    "title": "Data Scientist",
                    "company": "AI Innovations",
                    "description": "Build machine learning models and analyze complex datasets.",
                    "skills": ["Python", "TensorFlow", "SQL"]
                },
                {
                    "title": "ML Engineer",
                    "company": "DataTech Corp",
                    "description": "Deploy and maintain machine learning pipelines in production.",
                    "skills": ["PyTorch", "MLOps", "AWS"]
                }
            ]
        }
        
        # Get relevant jobs or use generic templates
        relevant_jobs = job_templates.get(role, job_templates.get("full stack developer", []))
        
        recommendations = []
        for i, job_template in enumerate(relevant_jobs[:limit]):
            # Calculate match percentage based on overall score
            match_percentage = min(95, max(60, score + (i * 5)))
            
            recommendations.append(JobRecommendation(
                job_title=job_template["title"],
                company=job_template["company"],
                description=job_template["description"],
                required_skills=job_template["skills"],
                match_percentage=match_percentage,
                salary_range="$80,000 - $120,000" if "senior" not in job_template["title"].lower() else "$120,000 - $180,000",
                location=location or "Remote",
                url="https://example.com/job/" + str(i)
            ))
        
        return recommendations
    
    def calculate_skill_match(
        self, 
        job_skills: List[str], 
        candidate_skills: List[str]
    ) -> float:
        """Calculate percentage match between job requirements and candidate skills"""
        if not job_skills:
            return 0.0
        
        job_skills_lower = [s.lower() for s in job_skills]
        candidate_skills_lower = [s.lower() for s in candidate_skills]
        
        matches = sum(
            1 for job_skill in job_skills_lower
            if any(candidate_skill in job_skill or job_skill in candidate_skill 
                   for candidate_skill in candidate_skills_lower)
        )
        
        return (matches / len(job_skills)) * 100
