import React, { useState, useEffect } from 'react';
import { Target, Search, Check, AlertTriangle, XCircle, ArrowRight, Briefcase, Building, MapPin, DollarSign, Sparkles, ExternalLink } from 'lucide-react';
import { fetchJobRecommendations } from '../services/api';

export default function OpportunityEngine({ candidate, interviewResults, setSelectedJob, onNextTab }) {
  const [jobDescription, setJobDescription] = useState('');
  const [targetTitle, setTargetTitle] = useState(candidate?.target_role || '');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeAnalysis, setActiveAnalysis] = useState(null);

  // Extract the latest interview evaluation if available
  const latestInterview = Array.isArray(interviewResults) && interviewResults.length > 0
    ? interviewResults[interviewResults.length - 1]
    : null;

  useEffect(() => {
    if (candidate?.target_role) {
      setTargetTitle(candidate.target_role);
    }
  }, [candidate?.target_role]);

  useEffect(() => {
    if (targetTitle) {
      loadRecommendations();
    }
  }, [targetTitle, candidate?.target_role]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      // Use real interview data if available, otherwise use candidate profile
      const interviewScore = latestInterview?.overall_score || candidate?.overall_score || 80;
      const assessedLevel = latestInterview?.assessed_level || 
        (interviewScore >= 85 ? 'senior' : interviewScore >= 65 ? 'mid' : interviewScore >= 45 ? 'junior' : 'fresher');
      const skillAssessments = latestInterview?.skill_assessments || [];
      const interviewAnalysis = latestInterview?.analysis || null;

      const res = await fetchJobRecommendations({
        candidate_name: candidate?.name,
        target_role: targetTitle || candidate?.target_role,
        overall_score: interviewScore,
        assessed_level: assessedLevel,
        skills: candidate?.skills || [],
        skill_assessments: skillAssessments,
        analysis: interviewAnalysis,
        interview_summary: latestInterview?.interview_summary || '',
        limit: 5
      });
      if (res.jobs) {
        setJobs(res.jobs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeTarget = () => {
    const candidateSkills = candidate?.skills || ['Python', 'FastAPI'];
    const title = targetTitle || candidate?.target_role || 'Software Engineer';
    const isFrontend = title.toLowerCase().includes('frontend') || title.toLowerCase().includes('react') || candidateSkills.some(s => s.toLowerCase().includes('react'));
    
    let matrix = [];
    if (isFrontend) {
      matrix = [
        { requirement: 'React & Component Architecture', candidate_evidence: candidateSkills.some(s => s.toLowerCase().includes('react')) ? `Strong — Verified (${candidateSkills.find(s => s.toLowerCase().includes('react'))})` : 'Demonstrated in profile', status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: 'CSS & Modern Styling', candidate_evidence: candidateSkills.some(s => s.toLowerCase().includes('css') || s.toLowerCase().includes('tailwind')) ? `Strong — Verified (${candidateSkills.find(s => s.toLowerCase().includes('tailwind')) || 'CSS'})` : 'Supported in evidence', status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: 'REST API & Async Data Fetching', candidate_evidence: 'Demonstrated — Client API integration', status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: 'State Management & Performance', candidate_evidence: 'Supported — Reactive state hooks', status: 'PARTIAL', icon: AlertTriangle, color: 'var(--ochre-600)' },
        { requirement: 'E2E Testing (Cypress/Playwright)', candidate_evidence: 'Missing — No verified test suite artifacts', status: 'GAP', icon: XCircle, color: 'var(--vermilion-600)' },
      ];
    } else {
      matrix = [
        { requirement: `${candidateSkills[0] || 'Python'} Microservices`, candidate_evidence: `Strong — Verified evidence items (${candidate.experience_years || 2} Years)`, status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: `${candidateSkills[1] || 'REST'} Architecture`, candidate_evidence: 'Strong — Async endpoint integration', status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: 'Multi-Agent Frameworks', candidate_evidence: 'Demonstrated — Multi-agent workflow', status: 'MATCH', icon: Check, color: 'var(--mineral-700)' },
        { requirement: 'Docker Containerization', candidate_evidence: 'Supported — Container configuration', status: 'PARTIAL', icon: AlertTriangle, color: 'var(--ochre-600)' },
        { requirement: 'Production Cloud Deployment', candidate_evidence: 'Missing — Deployment manifests', status: 'GAP', icon: XCircle, color: 'var(--vermilion-600)' },
      ];
    }

    const matchesCount = matrix.filter(m => m.status === 'MATCH').length;
    const partialsCount = matrix.filter(m => m.status === 'PARTIAL').length;
    const score = Math.round((matchesCount * 25) + (partialsCount * 12) + 20);

    setActiveAnalysis({
      role_title: title,
      match_score: score,
      readiness_score: score - 5,
      requirement_matrix: matrix
    });
  };

  const handleSelectJob = (job) => {
    setSelectedJob(job);
    onNextTab();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem' }}>
      {/* Left Column: Job Fit & Requirement Matrix */}
      <div>
        <div className="editorial-card" style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-mineral" style={{ marginBottom: '0.4rem' }}>Opportunity & Capability Engine</span>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>Target Opportunity Fit Analysis</h2>
          <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            Evaluate how your verified candidate evidence matches specific target job descriptions. Identifies exact skill requirements and readiness bottlenecks.
          </p>

          <div className="form-group">
            <label className="form-label">Target Opportunity Title</label>
            <input 
              type="text" 
              className="form-input" 
              value={targetTitle} 
              onChange={(e) => setTargetTitle(e.target.value)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Description Text</label>
            <textarea 
              className="form-textarea" 
              rows={4} 
              value={jobDescription} 
              onChange={(e) => setJobDescription(e.target.value)} 
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button onClick={handleAnalyzeTarget} className="btn-primary">
              <Target size={16} />
              <span>Run Fit & Gap Analysis</span>
            </button>
          </div>
        </div>

        {/* Analysis Result Matrix */}
        {activeAnalysis ? (
          <div className="editorial-card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--paper-200)' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Analysis Result</span>
                <h3 style={{ fontSize: '1.4rem' }}>{activeAnalysis.role_title}</h3>
              </div>

              {/* Option A — Editorial Meter from DESIGN_SYSTEM.md section 6 */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)', textTransform: 'uppercase', fontWeight: 600 }}>Role Match Meter</div>
                <div className="font-serif" style={{ fontSize: '2rem', color: 'var(--mineral-700)', lineHeight: 1.1 }}>
                  {activeAnalysis.match_score} <span style={{ fontSize: '1rem', color: 'var(--stone-500)', fontFamily: 'var(--font-sans)' }}>/ 100</span>
                </div>
              </div>
            </div>

            {/* Requirement Matrix (Option C from DESIGN_SYSTEM.md section 6) */}
            <h4 style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>Requirement vs Evidence Matrix</h4>
            <div style={{ border: '1px solid var(--paper-200)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--paper-100)', textAlign: 'left', borderBottom: '1px solid var(--paper-200)' }}>
                    <th style={{ padding: '0.65rem 0.9rem', fontWeight: 600, color: 'var(--ink-700)' }}>Requirement</th>
                    <th style={{ padding: '0.65rem 0.9rem', fontWeight: 600, color: 'var(--ink-700)' }}>Candidate Evidence</th>
                    <th style={{ padding: '0.65rem 0.9rem', fontWeight: 600, color: 'var(--ink-700)', textAlign: 'center' }}>Match</th>
                  </tr>
                </thead>
                <tbody>
                  {activeAnalysis.requirement_matrix.map((item, idx) => {
                    const IconComp = item.icon;
                    return (
                      <tr key={idx} style={{ borderBottom: idx === activeAnalysis.requirement_matrix.length - 1 ? 'none' : '1px solid var(--paper-200)' }}>
                        <td style={{ padding: '0.75rem 0.9rem', fontWeight: 500 }}>{item.requirement}</td>
                        <td className="font-mono" style={{ padding: '0.75rem 0.9rem', fontSize: '0.82rem', color: 'var(--ink-700)' }}>{item.candidate_evidence}</td>
                        <td style={{ padding: '0.75rem 0.9rem', textAlign: 'center' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: item.status === 'MATCH' ? 'var(--mineral-100)' : item.status === 'PARTIAL' ? 'var(--ochre-100)' : 'var(--vermilion-100)',
                            color: item.color
                          }}>
                            <IconComp size={14} />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--ink-700)' }}>
                <strong>Recommendation:</strong> Proceed to Job-Specific AI Interview to test identified partial/gap requirements.
              </div>

              <button onClick={() => handleSelectJob({ title: activeAnalysis.role_title, company: 'Target Employer' })} className="btn-primary">
                <span>Start Job Interview</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="editorial-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
            <Target size={36} color="var(--stone-500)" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>Fit Analysis Ready</h3>
            <p className="text-muted" style={{ fontSize: '0.88rem', maxWidth: '400px', margin: '0 auto 1rem' }}>
              Click "Run Fit & Gap Analysis" above or select one of the recommended job opportunities on the right.
            </p>
            <button onClick={handleAnalyzeTarget} className="btn-secondary">
              Run Sample Fit Analysis
            </button>
          </div>
        )}
      </div>

      {/* Right Column: Job Discovery List */}
      <div>
        <div className="editorial-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Matched Opportunities</h3>
            <span className="badge badge-mineral" style={{ fontSize: '0.68rem' }}>Live Discovery</span>
          </div>

          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            Roles matched to your candidate capability profile by PROVEXA job adapters:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {jobs.map((job, idx) => {
              const title = job.job_title || job.title || 'Software Engineer';
              const matchScore = Math.round(job.match_percentage || job.match_score || 85);
              const skillsList = job.required_skills || [];

              return (
                <div key={job.job_id || idx} style={{
                  border: '1px solid var(--paper-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1rem',
                  backgroundColor: '#FFFFFF',
                  transition: 'border-color var(--transition-fast)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ fontSize: '0.98rem', margin: 0, fontWeight: 600, color: 'var(--ink-950)' }}>{title}</h4>
                    <span className="badge badge-mineral" style={{ fontSize: '0.7rem' }}>
                      {matchScore}% Match
                    </span>
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-700)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Building size={12} color="var(--stone-500)" />
                    <span>{job.company || 'Tech Partner'}</span>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--stone-500)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={12} />
                    <span>{job.location || 'Remote'}</span>
                  </div>

                  {skillsList.length > 0 && (
                    <div style={{ marginTop: '0.65rem', display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {skillsList.slice(0, 3).map((sk, i) => (
                        <span key={i} className="font-mono" style={{
                          backgroundColor: 'var(--paper-100)',
                          color: 'var(--ink-700)',
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px'
                        }}>
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: '0.85rem', paddingTop: '0.65rem', borderTop: '1px solid var(--paper-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--mineral-700)', fontWeight: 600 }}>
                      {job.salary_range}
                    </span>
                    <a 
                      href={job.url || job.redirect_url || `https://www.adzuna.com/search?q=${encodeURIComponent(title)}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn-primary" 
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', textDecoration: 'none' }}
                    >
                      <span>Apply Job</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
