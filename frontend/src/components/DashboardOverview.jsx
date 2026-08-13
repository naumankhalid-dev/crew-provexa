import React from 'react';
import { 
  ShieldCheck, TrendingUp, Award, BookOpen, FileText, 
  Briefcase, CheckCircle2, ArrowRight, Activity, Cpu, Sparkles, Layers
} from 'lucide-react';

export default function DashboardOverview({ candidate, capabilities = [], onNavigateTab }) {
  const capsList = Array.isArray(capabilities) ? capabilities : [];
  const strongCount = capsList.filter(c => c.status === 'STRONG' || c.status === 'DEMONSTRATED').length;
  const gapCount = capsList.filter(c => c.status === 'GAP').length;
  const totalEvidence = capsList.reduce((acc, c) => acc + (c.evidence_count || 1), 0);
  const avgReadiness = capsList.length > 0
    ? Math.round(capsList.reduce((sum, c) => sum + (c.score || 70), 0) / capsList.length)
    : 0;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Top Welcome Banner */}
      <div className="editorial-card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, #171715 0%, #22221F 100%)', color: '#FFFFFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="badge" style={{ backgroundColor: 'var(--mineral-700)', color: '#FFFFFF', marginBottom: '0.5rem' }}>
              VANTERIX Intelligence Dashboard
            </span>
            <h1 style={{ fontSize: '1.85rem', margin: '0.3rem 0', color: '#FFFFFF' }}>
              Welcome back, {candidate?.name || 'Candidate'}
            </h1>
            <p style={{ color: 'var(--stone-500)', fontSize: '0.9rem', maxWidth: '650px' }}>
              Target Role: <strong>{candidate?.target_role || 'Not Specified'}</strong> • Verified Evidence Capabilities & Real-Time Job Readiness.
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>OVERALL READINESS</div>
            <div className="font-mono" style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--mineral-100)' }}>
              {avgReadiness}%
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Activity size={22} color="var(--mineral-100)" />
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>{avgReadiness}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)' }}>Readiness Score</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldCheck size={22} color="#10b981" />
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>{strongCount} / {capabilities.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)' }}>Verified Capabilities</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Layers size={22} color="var(--ochre-600)" />
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>{totalEvidence} Artifacts</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)' }}>Evidence Proof Items</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu size={22} color="#ef4444" />
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>{gapCount} Identified</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)' }}>Skill Gaps to Bridge</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Capabilities & Quick Action Tools */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Left Main Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Capability Matrix Summary */}
          <div className="editorial-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Verified Capability Matrix</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem', margin: 0 }}>
                  Real-time capability evaluation backed by GitHub repositories and code analysis.
                </p>
              </div>
              <button onClick={() => onNavigateTab('profile')} className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
                <span>Manage Profile & Evidence</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {capsList.length === 0 ? (
                <div style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  backgroundColor: 'var(--paper-50)',
                  border: '1px dashed var(--paper-200)',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  <Sparkles size={28} color="var(--mineral-700)" style={{ margin: '0 auto 0.65rem' }} />
                  <h4 style={{ fontSize: '1rem', margin: '0 0 0.25rem' }}>No Capability Matrix Saved Yet</h4>
                  <p className="text-muted" style={{ fontSize: '0.82rem', maxWidth: '420px', margin: '0 auto 1.25rem' }}>
                    Welcome to PROVEXA! Import your GitHub profile, LinkedIn, and resume in the Evidence Hub to build your real capability matrix.
                  </p>
                  <button onClick={() => onNavigateTab('profile')} className="btn-primary" style={{ margin: '0 auto', fontSize: '0.82rem' }}>
                    <span>Analyze Evidence & Build Profile</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              ) : (
                capsList.map((cap, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem',
                    border: '1px solid var(--paper-200)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: cap.status === 'GAP' ? 'var(--vermilion-100)' : '#FFFFFF'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {cap.status === 'STRONG' || cap.status === 'DEMONSTRATED' ? (
                        <CheckCircle2 size={18} color="var(--mineral-700)" />
                      ) : (
                        <Activity size={18} color="var(--vermilion-600)" />
                      )}
                      <div>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--ink-950)' }}>{cap.skill_name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--stone-500)' }}>
                          {cap.evidence_count} Verified Evidence Files
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700 }}>{cap.score}%</span>
                      <span className={`badge ${
                        cap.status === 'STRONG' ? 'badge-mineral' :
                        cap.status === 'DEMONSTRATED' ? 'badge-dark' :
                        cap.status === 'GAP' ? 'badge-vermilion' : 'badge-stone'
                      }`}>
                        {cap.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Action Navigation Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div 
              onClick={() => onNavigateTab('opportunities')}
              className="editorial-card" 
              style={{ cursor: 'pointer', transition: 'all var(--transition-fast)', border: '1px solid var(--paper-200)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
                <Briefcase size={20} color="var(--mineral-700)" />
                <h4 style={{ fontSize: '1rem', margin: 0 }}>Opportunity Engine</h4>
              </div>
              <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
                Discover real job listings matched to your capability model with Adzuna live search.
              </p>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--mineral-700)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                Explore Opportunities <ArrowRight size={14} />
              </span>
            </div>

            <div 
              onClick={() => onNavigateTab('interview')}
              className="editorial-card" 
              style={{ cursor: 'pointer', transition: 'all var(--transition-fast)', border: '1px solid var(--paper-200)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
                <Sparkles size={20} color="var(--mineral-700)" />
                <h4 style={{ fontSize: '1rem', margin: 0 }}>Interview Arena</h4>
              </div>
              <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
                Take an AI adaptive technical interview tailored to your target job role.
              </p>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--mineral-700)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                Start AI Interview <ArrowRight size={14} />
              </span>
            </div>

            <div 
              onClick={() => onNavigateTab('course')}
              className="editorial-card" 
              style={{ cursor: 'pointer', transition: 'all var(--transition-fast)', border: '1px solid var(--paper-200)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
                <BookOpen size={20} color="var(--mineral-700)" />
                <h4 style={{ fontSize: '1rem', margin: 0 }}>Personalized Course</h4>
              </div>
              <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
                Strategic 2-3 skill gap crash course generated specifically for your readiness sprint.
              </p>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--mineral-700)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                Open Learning Path <ArrowRight size={14} />
              </span>
            </div>

            <div 
              onClick={() => onNavigateTab('resume')}
              className="editorial-card" 
              style={{ cursor: 'pointer', transition: 'all var(--transition-fast)', border: '1px solid var(--paper-200)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
                <FileText size={20} color="var(--mineral-700)" />
                <h4 style={{ fontSize: '1rem', margin: 0 }}>ATS Resume Tailor</h4>
              </div>
              <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
                Inject newly mastered skills and verified evidence into your target job resume.
              </p>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--mineral-700)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                Tailor Resume <ArrowRight size={14} />
              </span>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div>
          {/* Quick Profile Summary */}
          <div className="editorial-card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Candidate Intelligence</h4>
            <div style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div>
                <span className="text-muted">Target Role:</span>
                <div style={{ fontWeight: 600, color: candidate?.target_role ? 'var(--ink-950)' : 'var(--stone-500)' }}>
                  {candidate?.target_role || 'Not Specified'}
                </div>
              </div>
              <div>
                <span className="text-muted">Experience:</span>
                <div style={{ fontWeight: 600, color: 'var(--ink-950)' }}>{candidate?.experience_years || 2} Years</div>
              </div>
              <div>
                <span className="text-muted">Email:</span>
                <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-950)' }}>{candidate?.email}</div>
              </div>
              {candidate?.github_url && (
                <div>
                  <span className="text-muted">GitHub Profile:</span>
                  <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--mineral-700)' }}>{candidate.github_url}</div>
                </div>
              )}
            </div>
          </div>

          {/* Core System Status */}
          <div className="editorial-card" style={{ backgroundColor: 'var(--paper-100)' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.65rem' }}>PROVEXA Engine Status</h4>
            <div style={{ fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: 'var(--stone-500)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>NeonDB PostgreSQL</span>
                <strong style={{ color: 'var(--mineral-700)' }}>CONNECTED</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>FastMail 2FA OTP</span>
                <strong style={{ color: 'var(--mineral-700)' }}>READY</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>CrewAI Gateway</span>
                <strong style={{ color: 'var(--mineral-700)' }}>ONLINE</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
