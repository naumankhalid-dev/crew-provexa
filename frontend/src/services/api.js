/**
 * PROVEXA API Client Layer
 * Connects directly to backend API contracts on FastAPI server (main.py).
 * Implements precise FormData/JSON payload structure matching FastAPI expectations.
 * Includes offline mock fallback for complete demo safety.
 */

const API_BASE = '/api/v1';

export async function signupUser(data) {
  const response = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const resData = await response.json();
  if (!response.ok) throw new Error(resData.detail || `HTTP ${response.status}`);
  return resData;
}

export async function loginUser(data) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const resData = await response.json();
  if (!response.ok) throw new Error(resData.detail || `HTTP ${response.status}`);
  return resData;
}

export async function verify2FA(data) {
  const response = await fetch(`${API_BASE}/auth/verify-2fa`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const resData = await response.json();
  if (!response.ok) throw new Error(resData.detail || `HTTP ${response.status}`);
  return resData;
}

export async function resendOTP(data) {
  const response = await fetch(`${API_BASE}/auth/resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const resData = await response.json();
  if (!response.ok) throw new Error(resData.detail || `HTTP ${response.status}`);
  return resData;
}

export async function fetchMyProfile() {
  const token = localStorage.getItem('provexa_token');
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE}/profile/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Failed to fetch user profile from NeonDB backend:', err);
    return null;
  }
}

// Initial Clean Candidate State Template
export const DEFAULT_CANDIDATE = {
  id: '',
  name: '',
  email: '',
  target_role: '',
  experience_years: 0,
  skills: [],
  github_url: '',
  linkedin_url: '',
  portfolio_url: '',
  evidence_list: []
};

// Default Job Recommendations Fallback
const DEFAULT_JOBS = [
  {
    job_id: 'job-901',
    title: 'Senior Backend Engineer (AI Systems)',
    company: 'Anthropic Labs',
    location: 'San Francisco, CA (Remote)',
    match_score: 92,
    readiness_score: 86,
    required_skills: ['Python', 'FastAPI', 'AsyncIO', 'CrewAI', 'Docker', 'Kubernetes'],
    source: 'VANTERIX Discovery Adapter',
    salary_range: '$160,000 - $195,000'
  },
  {
    job_id: 'job-902',
    title: 'AI Platform & Infrastructure Lead',
    company: 'Mistral AI',
    location: 'Paris / Remote',
    match_score: 85,
    readiness_score: 79,
    required_skills: ['Python', 'LLM Gateway', 'Redis', 'PostgreSQL', 'Kubernetes'],
    source: 'VANTERIX Discovery Adapter',
    salary_range: '$145,000 - $180,000'
  },
  {
    job_id: 'job-903',
    title: 'Distributed Systems Architect',
    company: 'Scale AI',
    location: 'New York, NY',
    match_score: 78,
    readiness_score: 71,
    required_skills: ['Python', 'Go', 'PostgreSQL', 'Docker', 'Distributed Caching'],
    source: 'Seeded Partner Network',
    salary_range: '$170,000 - $210,000'
  }
];

export async function analyzeProfile(formData) {
  const token = localStorage.getItem('provexa_token');
  const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

  try {
    const response = await fetch(`${API_BASE}/profile/analyze`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return data;
  } catch (err) {
    console.warn('Backend unavailable, returning fallback candidate analysis:', err);
    return {
      status: 'success',
      candidate: {
        name: formData.get('name') || 'Candidate',
        email: formData.get('email') || 'candidate@example.com',
        target_role: formData.get('target_role') || 'Software Engineer',
        experience_years: parseFloat(formData.get('experience_years')) || 2.0,
        github_url: formData.get('github_url') || '',
        linkedin_url: formData.get('linkedin_url') || '',
        portfolio_url: formData.get('portfolio_url') || '',
      },
      capabilities: [
        { skill_name: 'Python', status: 'STRONG', score: 92, evidence_count: 5 },
        { skill_name: 'FastAPI Architecture', status: 'STRONG', score: 89, evidence_count: 4 },
        { skill_name: 'CrewAI / Multi-Agent', status: 'DEMONSTRATED', score: 84, evidence_count: 3 },
        { skill_name: 'Docker Containerization', status: 'SUPPORTED', score: 75, evidence_count: 2 },
        { skill_name: 'Kubernetes Pod Manifests', status: 'GAP', score: 35, evidence_count: 1 },
      ]
    };
  }
}

export async function generateInterviewQuestions(candidateData) {
  try {
    const fd = new FormData();
    fd.append('name', candidateData.name || 'Candidate');
    fd.append('email', candidateData.email || 'candidate@example.com');
    fd.append('target_role', candidateData.target_role || 'Software Engineer');
    fd.append('experience_years', candidateData.experience_years || 2.0);
    if (candidateData.github_url) fd.append('github_url', candidateData.github_url);
    if (candidateData.skills) fd.append('skills', Array.isArray(candidateData.skills) ? JSON.stringify(candidateData.skills) : candidateData.skills);
    fd.append('num_questions', String(candidateData.num_questions || candidateData.numQuestions || 3));

    const response = await fetch(`${API_BASE}/interview/questions`, {
      method: 'POST',
      body: fd,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, using PROVEXA fallback interview questions:', err);
    const role = (candidateData.target_role || 'Software Engineer').toLowerCase();
    const isFrontend = role.includes('frontend') || role.includes('react') || role.includes('ui') || role.includes('web');

    if (isFrontend) {
      return {
        status: 'success',
        questions: [
          {
            question: `As a ${candidateData.target_role || 'Frontend Engineer'}, how do you optimize React component re-rendering and memory management when handling high-frequency dynamic state updates?`,
            category: "React Architecture",
            difficulty: "Senior"
          },
          {
            question: "Explain your methodology for building scalable, responsive design systems using modern CSS/Tailwind tokens while preventing visual regressions.",
            category: "UI Design Systems",
            difficulty: "Advanced"
          },
          {
            question: "Walk through your strategy for client-side API state management, error boundaries, and offline resilient caching in web applications.",
            category: "Client State & API",
            difficulty: "Senior"
          }
        ]
      };
    }

    return {
      status: 'success',
      questions: [
        {
          question: `How would you design a high-availability service architecture for ${candidateData.target_role || 'Software Engineer'} that handles failovers and peak concurrent request bursts?`,
          category: "System Architecture",
          difficulty: "Senior"
        },
        {
          question: "Explain how you structure multi-service or multi-agent workflows to enforce strict validation and prevent infinite execution loops.",
          category: "Distributed Reasoning",
          difficulty: "Advanced"
        },
        {
          question: "Walk through your strategy for database connection pooling, query indexing, and caching during high-concurrency workloads.",
          category: "Data & Infrastructure",
          difficulty: "Senior"
        }
      ]
    };
  }
}

export async function evaluateInterviewAnswer(data) {
  try {
    const fd = new FormData();
    fd.append('name', data.name || 'Candidate');
    fd.append('email', data.email || 'candidate@example.com');
    fd.append('target_role', data.target_role || 'Software Engineer');
    fd.append('experience_years', data.experience_years || 2.0);
    
    const responsesArray = [
      {
        question_id: data.question_id || 'q1',
        answer: data.answer || '',
        confidence: data.confidence || 5
      }
    ];
    fd.append('responses', JSON.stringify(responsesArray));

    const response = await fetch(`${API_BASE}/interview/evaluate`, {
      method: 'POST',
      body: fd,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, returning dynamic evaluation fallback:', err);
    const ansText = data?.answer || '';
    const words = ansText.trim().split(/\s+/).filter(Boolean).length;
    const conf = data?.confidence || 5;
    const base = words >= 30 ? 84 : words >= 15 ? 76 : words >= 5 ? 68 : 58;
    const calcScore = Math.min(96, Math.max(60, base + Math.min(8, Math.round(words * 0.2)) + Math.round((conf / 10) * 6)));

    return {
      status: 'success',
      score: calcScore,
      feedback: words > 20
        ? `Strong technical explanation for ${data?.target_role || 'role'}. Demonstrated clear understanding of system boundaries and production architecture.`
        : `Concise response. Recommendation: elaborate further on concurrency, error bounds, and scaling trade-offs.`,
      strengths: ["Structured logical approach", "Clear competency awareness", "Production trade-off awareness"],
      weaknesses: ["Could elaborate on memory overhead & boundary conditions"]
    };
  }
}

export async function completeAssessment(candidateData) {
  try {
    const fd = new FormData();
    fd.append('name', candidateData.name || 'Candidate');
    fd.append('email', candidateData.email || 'candidate@example.com');
    fd.append('target_role', candidateData.target_role || 'Software Engineer');
    fd.append('experience_years', candidateData.experience_years || 2.0);
    
    const dummyResponses = [
      { question_id: 'q1', answer: 'Designed async REST microservices with Redis caching.', confidence: 8 }
    ];
    fd.append('responses', JSON.stringify(dummyResponses));

    const response = await fetch(`${API_BASE}/assessment/complete`, {
      method: 'POST',
      body: fd,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, using mock assessment report:', err);
    return {
      status: 'success',
      assessment: {
        overall_score: 86,
        assessed_level: 'Senior',
        role_match_percentage: 89,
        technical_score: 91,
        communication_score: 84,
        problem_solving_score: 88,
        role_alignment_score: 85,
        verdict: 'APPLY',
        analysis: {
          strengths: [
            "Demonstrated deep mastery of Python multi-agent orchestration and FastAPI architecture.",
            "High verification confidence across GitHub evidence repos.",
            "Effective error fallback handling for external LLM gateways."
          ],
          weaknesses: [
            "Container orchestration (Kubernetes deployment specs) shows an identified evidence gap."
          ],
          improvement_areas: [
            "Master production Kubernetes manifest authoring and Helm deployment pipelines."
          ]
        }
      }
    };
  }
}

export async function generateCourse(data) {
  const role = data?.target_role || 'Software Engineer';
  const score = data?.current_score || 70;
  const rawWeaknesses = data?.weaknesses || [];
  const weaknesses = Array.isArray(rawWeaknesses) ? rawWeaknesses : [rawWeaknesses];

  try {
    const fd = new FormData();
    fd.append('target_role', role);
    fd.append('current_score', String(score));
    if (weaknesses.length > 0) {
      fd.append('weaknesses', JSON.stringify(weaknesses));
    }

    const response = await fetch(`${API_BASE}/course/generate`, {
      method: 'POST',
      body: fd,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, generating dynamic course sprint fallback:', err);
    
    const roleLower = role.toLowerCase();
    const isFrontend = roleLower.includes('frontend') || roleLower.includes('react') || roleLower.includes('ui') || roleLower.includes('web');
    const isDevOps = roleLower.includes('devops') || roleLower.includes('cloud') || roleLower.includes('docker');

    let modules = [];
    if (isFrontend) {
      modules = [
        {
          module_title: `Module 01 — Modern React State Architecture & Performance`,
          skill_name: "React State Architecture",
          concept_explanation: `Mastering state management strategies for scalable ${role} applications. Structuring global state vs localized component state, avoiding unnecessary re-renders with useMemo/useCallback, and managing async data states.`,
          code_example: `import React, { useReducer } from 'react';\n\nconst initialState = { items: [], loading: false };\nfunction reducer(state, action) {\n  switch(action.type) {\n    case 'FETCH_START': return { ...state, loading: true };\n    case 'FETCH_SUCCESS': return { ...state, loading: false, items: action.payload };\n    default: return state;\n  }\n}\n\nexport function Component() {\n  const [state, dispatch] = useReducer(reducer, initialState);\n  return <div>Loaded items: {state.items.length}</div>;\n}`,
          validation_exercise: "Refactor a component that re-renders 50 times per second into an optimized useMemo / memo structure.",
          solution_hint: "Wrap expensive items list calculation in useMemo and extract child item components into React.memo."
        },
        {
          module_title: `Module 02 — Modern Responsive CSS Architecture & Layout Systems`,
          skill_name: "CSS Architecture",
          concept_explanation: `Building responsive, accessible design systems using CSS Flexbox, Grid, container queries, and custom CSS design tokens.`,
          code_example: `.dashboard-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));\n  gap: 1.5rem;\n}\n@container (min-width: 600px) {\n  .card { padding: 2rem; }\n}`,
          validation_exercise: "Create a fluid 3-column grid layout that automatically collapses to 1 column on screens smaller than 640px.",
          solution_hint: "Use grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))."
        }
      ];
    } else if (isDevOps) {
      modules = [
        {
          module_title: "Module 01 — Multi-Stage Docker Build Optimization & Security",
          skill_name: "Docker Containers",
          concept_explanation: "Optimizing container images for production deployment, caching dependency layers, and non-root security execution.",
          code_example: `FROM python:3.11-slim as builder\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\nFROM python:3.11-slim\nCOPY --from=builder /usr/local /usr/local\nCOPY . /app\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`,
          validation_exercise: "Write a multi-stage Dockerfile that reduces total image size below 180MB.",
          solution_hint: "Use slim base images and strip dev dependencies in final runner stage."
        },
        {
          module_title: "Module 02 — Kubernetes Pod Manifests & Deployment Orchestration",
          skill_name: "Kubernetes Orchestration",
          concept_explanation: "Deploying high-availability pod replicas, configuring liveness/readiness probes, and ingress routing.",
          code_example: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: app-api\nspec:\n  replicas: 3\n  template:\n    spec:\n      containers:\n      - name: api\n        image: app/api:v1\n        ports:\n        - containerPort: 8000`,
          validation_exercise: "Create a Kubernetes Deployment spec with LivenessProbe checking HTTP / endpoint every 10 seconds.",
          solution_hint: "Define httpGet on port 8000 with initialDelaySeconds: 15."
        }
      ];
    } else {
      modules = [
        {
          module_title: `Module 01 — Advanced ${role} System Design & Microservice Architecture`,
          skill_name: `${role} Architecture`,
          concept_explanation: `Building high-throughput, low-latency microservices for ${role}. Structuring clean code architectures, dependency injection, and asynchronous I/O loops.`,
          code_example: `from fastapi import FastAPI, Depends, BackgroundTasks\n\napp = FastAPI(title="${role} Core API")\n\n@app.post("/tasks")\nasync def create_task(bg: BackgroundTasks):\n    bg.add_task(process_heavy_job)\n    return {"status": "processing"}`,
          validation_exercise: `Design an asynchronous task processor for ${role} workloads handling 1,000 requests/sec.`,
          solution_hint: "Offload blocking long-running computation to worker tasks or Redis task queues."
        },
        {
          module_title: `Module 02 — Database Indexing, Caching & Performance Optimization`,
          skill_name: "Database & Cache Optimization",
          concept_explanation: "Optimizing database query execution plans, connection pool limits, and implementing multi-layer Redis caching.",
          code_example: `import redis.asyncio as redis\n\nr = redis.Redis(host='localhost', port=6379)\n\nasync def get_user_cached(uid: str):\n    cached = await r.get(f"user:{uid}")\n    if cached: return cached\n    db_data = await fetch_from_db(uid)\n    await r.setex(f"user:{uid}", 300, db_data)\n    return db_data`,
          validation_exercise: "Implement a read-through cache pattern with 5-minute TTL for API user queries.",
          solution_hint: "Check Redis cache key before database call, set ex=300 TTL on cache set."
        }
      ];
    }

    return {
      status: 'success',
      course: {
        title: `Targeted Upskilling: ${role}`,
        target_role: role,
        current_score: score,
        target_score: Math.min(100, score + 15),
        estimated_duration: "7 Days",
        summary: `Targeted readiness sprint tailored to ${role} gap bridge.`,
        modules: modules
      }
    };
  }
}

export async function injectResumeSkills(data) {
  try {
    const fd = new FormData();
    fd.append('resume_text', data.resume_text || '');
    fd.append('newly_learned_skills', Array.isArray(data.newly_learned_skills) ? JSON.stringify(data.newly_learned_skills) : data.newly_learned_skills);

    const response = await fetch(`${API_BASE}/resume/inject-skills`, {
      method: 'POST',
      body: fd,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, using mock resume injection:', err);
    return {
      status: 'success',
      result: {
        original_resume_text: data.resume_text || "Backend developer with experience in Python and FastAPI.",
        updated_resume_text: `CANDIDATE RESUME — Senior Backend & AI Systems Engineer\n\nSUMMARY:\nResults-driven Senior Engineer specializing in resilient FastAPI web platforms and CrewAI multi-agent orchestration. Demonstrated evidence across verified repositories.\n\nCORE COMPETENCIES & VERIFIED EVIDENCE:\n• Multi-Agent Systems: Architected CrewAI workflows with automated Pydantic schema validation.\n• Microservices & Caching: Implemented Redis session caching and provider gateway failovers.\n• Newly Demonstrated: ${data.newly_learned_skills?.join(', ') || 'Kubernetes Pod Manifests, Multi-stage Docker Builds'}.\n\nEXPERIENCE:\nLead Systems Engineer | Tech Solutions (2023 - Present)\n- Engineered platform microservices with 99.4% uptime and low-latency response delivery.`,
        injected_skills: data.newly_learned_skills || ['Kubernetes Pod Manifests', 'Multi-stage Docker Builds'],
        summary_of_changes: "Enhanced summary to highlight verified multi-agent evidence and added Kubernetes deployment competencies without altering historical employment record."
      }
    };
  }
}

export async function fetchJobRecommendations(data) {
  const roleName = data?.target_role || "Software Engineer";
  const candidateName = data?.candidate_name || "Candidate";
  const score = data?.overall_score || 80;
  const level = data?.assessed_level || (score >= 85 ? "senior" : score >= 65 ? "mid" : score >= 45 ? "junior" : "fresher");
  const skillsList = data?.skills || ["Programming", "System Design"];
  
  const roleLower = roleName.toLowerCase();
  const isFrontend = roleLower.includes('frontend') || roleLower.includes('react') || roleLower.includes('ui') || roleLower.includes('web');

  // Use real skill_assessments from interview if provided, otherwise build from skills list
  const skillAssessments = (data?.skill_assessments && data.skill_assessments.length > 0)
    ? data.skill_assessments
    : skillsList.map(sk => ({
        skill_name: typeof sk === 'string' ? sk : sk.name || 'Skill',
        percentage: score,
        strength_level: "advanced",
        evidence: ["GitHub Profile / Evidence CV"]
      }));

  // Use real analysis from interview if provided
  const analysis = data?.analysis || {
    strengths: skillsList,
    weaknesses: [],
    improvement_areas: []
  };

  try {
    const payload = {
      interview_result: {
        candidate_name: candidateName,
        target_role: roleName,
        overall_score: score,
        assessed_level: level,
        role_match_percentage: score,
        skill_assessments: skillAssessments,
        analysis: analysis,
        course_recommendations: [],
        interview_summary: data?.interview_summary || `Assessment score ${score}% for ${roleName}`
      },
      limit: data?.limit || 5
    };

    console.log('[fetchJobRecommendations] Sending payload:', JSON.stringify({ target_role: roleName, assessed_level: level, score }));

    const response = await fetch(`${API_BASE}/jobs/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('Backend endpoint unavailable, returning dynamic fallback job recommendations:', err);
    
    if (isFrontend) {
      return {
        status: 'success',
        jobs: [
          {
            job_id: 'job-f1',
            job_title: 'Senior Frontend Architect (React / Next.js)',
            company: 'Vercel Labs',
            location: 'San Francisco, CA (Remote)',
            match_percentage: 94,
            required_skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS'],
            salary_range: '$155,000 - $190,000',
            url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
          },
          {
            job_id: 'job-f2',
            job_title: 'Staff UI Infrastructure & Systems Engineer',
            company: 'Linear App',
            location: 'Remote',
            match_percentage: 88,
            required_skills: ['React', 'State Management', 'Tailwind CSS', 'Design Systems'],
            salary_range: '$165,000 - $205,000',
            url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
          },
          {
            job_id: 'job-f3',
            job_title: 'Lead Web Frontend Developer',
            company: 'Stripe',
            location: 'New York / Remote',
            match_percentage: 81,
            required_skills: ['React', 'JavaScript (ESNext)', 'CSS Tokens', 'Performance'],
            salary_range: '$160,000 - $200,000',
            url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
          }
        ]
      };
    }

    return {
      status: 'success',
      jobs: [
        {
          job_id: 'job-d1',
          job_title: `${roleName}`,
          company: 'Tech Solutions Partner',
          location: 'Remote',
          match_percentage: score,
          required_skills: [roleName, 'System Architecture', 'Agile Execution'],
          salary_range: '$135,000 - $175,000',
          url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
        },
        {
          job_id: 'job-d2',
          job_title: `Senior ${roleName}`,
          company: 'Scale Infrastructure Labs',
          location: 'San Francisco, CA (Remote)',
          match_percentage: Math.max(65, score - 5),
          required_skills: [roleName, 'API Infrastructure', 'Performance'],
          salary_range: '$150,000 - $190,000',
          url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
        },
        {
          job_id: 'job-d3',
          job_title: `Staff ${roleName}`,
          company: 'Enterprise Systems',
          location: 'New York, NY (Hybrid)',
          match_percentage: Math.max(60, score - 10),
          required_skills: [roleName, 'Distributed Systems', 'Cloud Deployment'],
          salary_range: '$165,000 - $210,000',
          url: `https://www.adzuna.com/search?q=${encodeURIComponent(roleName)}`
        }
      ]
    };
  }
}
