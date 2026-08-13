import React, { useState } from 'react';
import Header from './components/Header';
import LandingAuth from './components/LandingAuth';
import ProfileEvidenceHub from './components/ProfileEvidenceHub';
import OpportunityEngine from './components/OpportunityEngine';
import InterviewArena from './components/InterviewArena';
import ReadinessVerdict from './components/ReadinessVerdict';
import PersonalizedCourse from './components/PersonalizedCourse';
import ResumeTailor from './components/ResumeTailor';
import SubscriptionDemo from './components/SubscriptionDemo';

export default function App() {
  const [activeTab, setActiveTab] = useState('profile');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(true);

  // Core Candidate Profile State
  const [candidate, setCandidate] = useState({
    id: 'cand-uuid-101',
    name: 'Nauman Khalid',
    email: 'nauman@vanterix.io',
    target_role: 'Senior Backend / AI Systems Engineer',
    experience_years: 4.5,
    skills: ['Python', 'FastAPI', 'CrewAI', 'Docker', 'PostgreSQL', 'System Design'],
    github_url: 'https://github.com/naumankhalid-dev',
    linkedin_url: 'https://linkedin.com/in/naumankhalid',
    portfolio_url: 'https://provexa.vanterix.io'
  });

  // Core Capability Matrix State
  const [capabilities, setCapabilities] = useState([
    { skill_name: 'Python Microservices', status: 'STRONG', score: 94, evidence_count: 7 },
    { skill_name: 'FastAPI REST Architecture', status: 'STRONG', score: 91, evidence_count: 5 },
    { skill_name: 'CrewAI / Multi-Agent', status: 'DEMONSTRATED', score: 87, evidence_count: 4 },
    { skill_name: 'Docker / Containers', status: 'SUPPORTED', score: 76, evidence_count: 3 },
    { skill_name: 'Kubernetes Pod Manifests', status: 'GAP', score: 35, evidence_count: 1 }
  ]);

  // Selected Target Job Opportunity
  const [selectedJob, setSelectedJob] = useState({
    job_id: 'job-901',
    title: 'Senior Backend Engineer (AI Systems)',
    company: 'Anthropic Labs',
    match_score: 92
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--paper-50)' }}>
      {/* Top Header Navigation */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        candidate={candidate}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSub={() => setIsSubOpen(true)}
        isAuth={isAuth}
      />

      {/* Main Workspace Surface */}
      <main className="app-container" style={{ flex: 1, padding: '2rem 1.5rem' }}>
        {activeTab === 'profile' && (
          <ProfileEvidenceHub 
            candidate={candidate}
            setCandidate={setCandidate}
            capabilities={capabilities}
            setCapabilities={setCapabilities}
            onNextTab={() => setActiveTab('interview')}
          />
        )}

        {activeTab === 'interview' && (
          <InterviewArena 
            candidate={candidate}
            selectedJob={selectedJob}
            onCompleteInterview={() => setActiveTab('verdict')}
          />
        )}

        {activeTab === 'verdict' && (
          <ReadinessVerdict 
            candidate={candidate}
            selectedJob={selectedJob}
            onGenerateCourse={() => setActiveTab('course')}
            onViewOpportunities={() => setActiveTab('opportunities')}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunityEngine 
            candidate={candidate}
            setSelectedJob={setSelectedJob}
            onNextTab={() => setActiveTab('interview')}
          />
        )}

        {activeTab === 'course' && (
          <PersonalizedCourse 
            candidate={candidate}
            selectedJob={selectedJob}
            onTailorResume={() => setActiveTab('resume')}
          />
        )}

        {activeTab === 'resume' && (
          <ResumeTailor 
            candidate={candidate}
            selectedJob={selectedJob}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--paper-200)',
        padding: '1.25rem 1.5rem',
        backgroundColor: '#FFFFFF',
        marginTop: 'auto',
        fontSize: '0.82rem',
        color: 'var(--stone-500)'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>PROVEXA</strong> — From potential to proof • Built by <strong>VANTERIX</strong>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <span>PostgreSQL Truth</span>
            <span>•</span>
            <span>Redis State</span>
            <span>•</span>
            <span>CrewAI Gateway</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <LandingAuth 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        isAuth={isAuth}
        setIsAuth={setIsAuth}
        candidate={candidate}
      />

      <SubscriptionDemo 
        isOpen={isSubOpen} 
        onClose={() => setIsSubOpen(false)} 
      />
    </div>
  );
}
