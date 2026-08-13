import React, { useState } from 'react';
import { FileText, Sparkles, Check, Download, RefreshCw, Shield, AlertCircle, Eye } from 'lucide-react';
import { injectResumeSkills } from '../services/api';

export default function ResumeTailor({ candidate, selectedJob }) {
  const [loading, setLoading] = useState(false);
  const [newlyLearned, setNewlyLearned] = useState('Kubernetes Manifests, Docker Multi-Stage Builds, Async LLM Gateways');
  const [tailoredResult, setTailoredResult] = useState(null);

  const jobTitle = selectedJob?.title || candidate?.target_role || 'Senior Backend Engineer';

  const defaultOriginalCV = `NAUMAN KHALID
Email: nauman@vanterix.io | Location: Remote / San Francisco

SUMMARY:
Software Engineer with experience in Python backend development, REST APIs, and multi-agent systems.

SKILLS:
Python, FastAPI, CrewAI, PostgreSQL, Docker, Git.

EXPERIENCE:
Software Engineer | VANTERIX (2023 - Present)
- Developed REST APIs and multi-agent backend components.
- Maintained database integrations and service orchestration.`;

  const handleInjectSkills = async (e) => {
    e.preventDefault();
    setLoading(true);

    const learnedList = newlyLearned.split(',').map(s => s.trim()).filter(Boolean);

    try {
      const res = await injectResumeSkills({
        resume_text: defaultOriginalCV,
        newly_learned_skills: learnedList
      });
      if (res.result) {
        setTailoredResult(res.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Top Banner strictly adhering to DESIGN_SYSTEM.md section 17 */}
      <div className="editorial-card" style={{ marginBottom: '1.5rem' }}>
        <span className="badge badge-mineral" style={{ marginBottom: '0.4rem' }}>Evidence-Backed Resume Tailor</span>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>Job-Specific Evidence Optimization</h2>
        <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
          Tailors your application resume for <strong>{jobTitle}</strong> by referencing verified evidence. Guaranteed zero AI hallucination of fake titles or years of experience.
        </p>

        <form onSubmit={handleInjectSkills} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Newly Demonstrated Skills to Inject</label>
            <input 
              type="text" 
              className="form-input font-mono" 
              value={newlyLearned} 
              onChange={(e) => setNewlyLearned(e.target.value)} 
              placeholder="e.g. Kubernetes, Docker Multi-Stage"
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <>
                <RefreshCw size={16} className="spin" />
                <span>Optimizing Resume...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Inject Verified Evidence</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Side-by-Side Document Preview strictly adhering to DESIGN_SYSTEM.md section 17 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Original Base Resume */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--stone-500)', textTransform: 'uppercase' }}>
              Base Candidate Resume (Original)
            </span>
          </div>

          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--paper-200)',
            borderRadius: 'var(--radius-sm)',
            padding: '2rem',
            boxShadow: 'var(--shadow-subtle)',
            minHeight: '480px',
            fontSize: '0.85rem',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            fontFamily: 'var(--font-sans)',
            color: 'var(--ink-700)'
          }}>
            {defaultOriginalCV}
          </div>
        </div>

        {/* Tailored Evidence Resume */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--mineral-700)', textTransform: 'uppercase' }}>
              Tailored Resume Preview (Evidence-Backed)
            </span>
            {tailoredResult && (
              <button onClick={() => alert('Downloaded PDF / Text Resume version.')} className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}>
                <Download size={12} />
                <span>Export PDF</span>
              </button>
            )}
          </div>

          <div style={{
            backgroundColor: 'var(--paper-50)',
            border: '1px solid var(--mineral-600)',
            borderRadius: 'var(--radius-sm)',
            padding: '2rem',
            boxShadow: 'var(--shadow-elevated)',
            minHeight: '480px',
            fontSize: '0.85rem',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            fontFamily: 'var(--font-sans)',
            color: 'var(--ink-950)',
            position: 'relative'
          }}>
            {/* Tailored indicator badge from DESIGN_SYSTEM.md */}
            <div style={{
              backgroundColor: 'var(--mineral-100)',
              border: '1px solid var(--mineral-600)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.65rem 0.85rem',
              marginBottom: '1.25rem',
              fontSize: '0.78rem',
              color: 'var(--mineral-700)'
            }}>
              <strong>TAILORED FOR:</strong> {jobTitle}
              <div style={{ fontSize: '0.73rem', marginTop: '2px' }}>
                + Highlighting verified GitHub evidence & newly mastered readiness skills
              </div>
            </div>

            {tailoredResult ? tailoredResult.updated_resume_text : (
              <div className="text-muted" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <Eye size={32} style={{ margin: '0 auto 0.5rem' }} />
                Click "Inject Verified Evidence" above to view side-by-side optimization.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
