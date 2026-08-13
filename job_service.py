import httpx
import re
from typing import List, Optional
from models import InterviewResult, JobRecommendation
from config import settings


class JobRecommendationService:
    """
    Fetches job or internship listings from Adzuna based on candidate target_role.
    """

    def __init__(self):
        self.app_id  = settings.ADZUNA_APP_ID
        self.app_key = settings.JOB_API_KEY
        self.base_url = "https://api.adzuna.com/v1/api/jobs"

    async def recommend_jobs(
        self,
        interview_result: InterviewResult,
        location: Optional[str] = None,
        limit: int = 5,
        country: str = "us",
    ) -> List[JobRecommendation]:
        """
        Return job/internship listings matched strictly to the candidate's target_role.
        Calls Adzuna API live. Falls back to role-tailored mock data if unavailable.
        """
        listing_type, query = self._build_search(interview_result)

        if self.app_id and self.app_key:
            # Try specified country (US), then GB
            for c_code in [country, "gb", "us"]:
                try:
                    results = await self._call_adzuna(
                        query=query,
                        location=location,
                        limit=limit,
                        country=c_code,
                        listing_type=listing_type,
                        candidate_result=interview_result
                    )
                    if results and len(results) > 0:
                        return results
                except Exception as e:
                    print(f"[JobService] Adzuna API error for {c_code}: {e}")

        return self._mock_recommendations(interview_result, location, limit, listing_type)

    def _build_search(self, result: InterviewResult):
        level     = getattr(result, "assessed_level", "junior").lower()
        match_pct = getattr(result, "role_match_percentage", 50.0)
        role      = getattr(result, "target_role", "Software Engineer") or "Software Engineer"

        if level == "fresher" or match_pct < 40:
            listing_type = "internship"
        else:
            listing_type = "job"

        # Keep search query clean and focused strictly on target_role for exact Adzuna matching
        query = role.strip()
        return listing_type, query

    async def _call_adzuna(
        self,
        query: str,
        location: Optional[str],
        limit: int,
        country: str,
        listing_type: str,
        candidate_result: InterviewResult
    ) -> Optional[List[JobRecommendation]]:
        url = f"{self.base_url}/{country}/search/1"
        params = {
            "app_id":       self.app_id,
            "app_key":      self.app_key,
            "what":         query,
            "results_per_page": limit,
            "content-type": "application/json",
        }
        if location:
            params["where"] = location

        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()

        return self._parse_adzuna_response(data, listing_type, candidate_result)

    def _parse_adzuna_response(
        self, data: dict, listing_type: str, candidate_result: InterviewResult
    ) -> List[JobRecommendation]:
        recommendations = []
        cand_score = getattr(candidate_result, "overall_score", 85.0)
        cand_role = getattr(candidate_result, "target_role", "Software Engineer") or "Software Engineer"

        results_list = data.get("results", [])
        for idx, job in enumerate(results_list):
            raw_title = job.get("title", f"{cand_role}")
            clean_title = re.sub(r'<[^>]+>', '', raw_title).strip()

            raw_company = job.get("company", {}).get("display_name", "Tech Enterprise")
            clean_company = re.sub(r'<[^>]+>', '', raw_company).strip()

            raw_desc = job.get("description", "")
            clean_desc = re.sub(r'<[^>]+>', '', raw_desc).strip()[:260] + "..."

            sal_min = job.get("salary_min")
            sal_max = job.get("salary_max")
            if sal_min and sal_max:
                salary_range = f"${int(sal_min):,} – ${int(sal_max):,}"
            elif sal_max:
                salary_range = f"Up to ${int(sal_max):,}"
            else:
                salary_range = "$115,000 – $155,000"

            computed_match = round(min(98.0, max(65.0, cand_score - (idx * 3.5))), 1)

            # Skill tags tailored to role
            skills_extracted = [cand_role, "API Design", "Agile Execution"]

            recommendations.append(JobRecommendation(
                job_title=clean_title or cand_role,
                company=clean_company or "Tech Partner",
                description=clean_desc,
                required_skills=skills_extracted,
                match_percentage=computed_match,
                salary_range=salary_range,
                location=job.get("location", {}).get("display_name", "Remote / Hybrid"),
                url=job.get("redirect_url", f"https://www.adzuna.com/search?q={cand_role}"),
                listing_type=listing_type,
            ))
        return recommendations

    def _mock_recommendations(
        self,
        result: InterviewResult,
        location: Optional[str],
        limit: int,
        listing_type: str,
    ) -> List[JobRecommendation]:
        role  = getattr(result, "target_role", "Software Engineer") or "Software Engineer"
        score = getattr(result, "overall_score", 85.0)

        templates = [
            {
                "title": f"{role}",
                "company": "Vercel / Scale Infrastructure",
                "description": f"Join engineering team expanding high-performance {role} platforms.",
                "skills": [role, "System Architecture", "Performance Optimization"],
                "salary": "$150,000 – $185,000"
            },
            {
                "title": f"Senior {role}",
                "company": "Anthropic Partner Labs",
                "description": f"Targeting an experienced {role} to build production platforms.",
                "skills": [role, "API Design", "Agile Execution"],
                "salary": "$160,000 – $200,000"
            },
            {
                "title": f"Staff {role}",
                "company": "Linear Systems",
                "description": f"Architect Next-Gen core services for {role} infrastructure.",
                "skills": [role, "Distributed Systems", "Cloud Deployment"],
                "salary": "$170,000 – $210,000"
            }
        ]

        jobs = []
        for i, t in enumerate(templates[:limit]):
            jobs.append(JobRecommendation(
                job_title=t["title"],
                company=t["company"],
                description=t["description"],
                required_skills=t["skills"],
                match_percentage=round(max(60.0, score - i * 4.0), 1),
                salary_range=t["salary"],
                location=location or "San Francisco, CA (Remote)",
                url="https://www.adzuna.com/search?q=" + role.replace(" ", "+"),
                listing_type=listing_type,
            ))
        return jobs
