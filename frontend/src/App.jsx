import React, { useState, useEffect, useContext } from 'react';
import Header from './components/Header';
import LandingAuth from './components/LandingAuth';
import DashboardOverview from './components/DashboardOverview';
import ProfileEvidenceHub from './components/ProfileEvidenceHub';
import OpportunityEngine from './components/OpportunityEngine';
import InterviewArena from './components/InterviewArena';
import ReadinessVerdict from './components/ReadinessVerdict';
import PersonalizedCourse from './components/PersonalizedCourse';
import ResumeTailor from './components/ResumeTailor';
import SubscriptionDemo from './components/SubscriptionDemo';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthContext } from './context/AuthContext';
import { fetchMyProfile } from './services/api';

export default function App() {
  const { isAuth, user, logout } = useContext(AuthContext);
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);

  // Dynamic Candidate Profile State
  const [candidate, setCandidate] = useState({
    id: user?.id || '',
    name: user?.name || '',
    email: user?.email || '',
    target_role: '',
    experience_years: 0,
    skills: [],
    github_url: '',
    linkedin_url: '',
    portfolio_url: ''
  });

  // Dynamic Capability Matrix State
  const [capabilities, setCapabilities] = useState([]);

  // Load user profile & capability matrix dynamically from NeonDB
  useEffect(() => {
    if (isAuth) {
      loadUserProfile();
    }
  }, [isAuth, user?.id]);

  const loadUserProfile = async () => {
    try {
      const res = await fetchMyProfile();
      if (res && res.status === 'success') {
        if (res.candidate) {
          setCandidate(prev => ({
            ...prev,
            id: res.candidate.id || user?.id || prev.id,
            name: res.candidate.name || user?.name || prev.name,
            email: res.candidate.email || user?.email || prev.email,
            target_role: res.candidate.target_role || '',
            experience_years: res.candidate.experience_years || 0,
            skills: res.candidate.skills || [],
            github_url: res.candidate.github_url || '',
            linkedin_url: res.candidate.linkedin_url || '',
            portfolio_url: res.candidate.portfolio_url || ''
          }));
        }
        if (res.capabilities) {
          setCapabilities(res.capabilities);
        }
      }
    } catch (err) {
      console.warn('Unable to load profile from NeonDB:', err);
    }
  };


  // State to hold completed interview evaluations
  const [interviewResults, setInterviewResults] = useState([]);

  // Selected Target Job Opportunity (null by default; populated when user selects job in Matched Opportunities)
  const [selectedJob, setSelectedJob] = useState(null);

  // 1. Unauthenticated Gateway: First thing the user sees is Login / Register
  if (!isAuth) {
    if (authView === 'register') {
      return <Register onSwitchToLogin={() => setAuthView('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthView('register')} />;
  }

  // 2. Authenticated Portal Workspace
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--paper-50)' }}>
      {/* Top Header Navigation with Logout button */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        candidate={candidate}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSub={() => setIsSubOpen(true)}
        isAuth={isAuth}
        onLogout={logout}
      />

      {/* Main Workspace Surface */}
      <main className="app-container" style={{ flex: 1, padding: '2rem 1.5rem' }}>
        {activeTab === 'dashboard' && (
          <DashboardOverview 
            candidate={candidate}
            capabilities={capabilities}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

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
            onCompleteInterview={(results) => {
              setInterviewResults(results);
              setActiveTab('verdict');
            }}
          />
        )}

        {activeTab === 'verdict' && (
          <ReadinessVerdict 
            candidate={candidate}
            selectedJob={selectedJob}
            interviewResults={interviewResults}
            onGenerateCourse={() => setActiveTab('course')}
            onViewOpportunities={() => setActiveTab('opportunities')}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunityEngine 
            candidate={candidate}
            interviewResults={interviewResults}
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
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
          <div>
            <strong>PROVEXA</strong> — From potential to proof • Built by <strong>VANTERIX</strong>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <span>NeonDB PostgreSQL</span>
            <span>•</span>
            <span>2FA Enforced</span>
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
        setIsAuth={() => {}}
        candidate={candidate}
        setCandidate={setCandidate}
      />

      <SubscriptionDemo 
        isOpen={isSubOpen} 
        onClose={() => setIsSubOpen(false)} 
      />
    </div>
  );
}
