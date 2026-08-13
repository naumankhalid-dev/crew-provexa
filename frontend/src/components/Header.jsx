import React from 'react';
import { ShieldCheck, UserCheck, Sparkles, Award, Lock, LogOut } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, candidate, onOpenAuth, onOpenSub, isAuth, onLogout }) {
  return (
    <header style={{
      backgroundColor: '#FFFFFF',
      borderBottom: '1px solid var(--paper-200)',
      padding: '0.9rem 1.5rem',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* Brand & VANTERIX Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--ink-950)' }}>
                PROVEXA
              </span>
              <span className="badge badge-dark">v0.2</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--stone-500)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '1px' }}>
              From potential to proof • By <strong style={{ color: 'var(--ink-900)' }}>VANTERIX</strong>
            </div>
          </div>
        </div>

        {/* Global Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '0.35rem' }}>
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'profile', label: '1. Evidence & Profile' },
            { id: 'interview', label: '2. AI Interview Arena' },
            { id: 'verdict', label: '3. Verdict & Report' },
            { id: 'opportunities', label: '4. Matched Opportunities' },
            { id: 'course', label: '5. Readiness Course' },
            { id: 'resume', label: '6. Resume Tailor' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Action controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button 
            onClick={onOpenSub} 
            className="btn-secondary" 
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
          >
            <Award size={14} color="var(--ochre-600)" />
            <span>Pro Readiness</span>
          </button>

          <button 
            onClick={onOpenAuth} 
            className="btn-secondary" 
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
          >
            {isAuth ? (
              <>
                <ShieldCheck size={14} color="var(--mineral-700)" />
                <span className="font-mono">{candidate?.name?.split(' ')[0] || 'Account'}</span>
                <span className="badge badge-mineral" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>2FA OK</span>
              </>
            ) : (
              <>
                <Lock size={14} />
                <span>Sign In / 2FA</span>
              </>
            )}
          </button>

          {isAuth && (
            <button
              onClick={onLogout}
              className="btn-secondary"
              title="Sign Out of Portal"
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.82rem',
                color: 'var(--vermilion-600)',
                borderColor: 'var(--vermilion-100)',
                backgroundColor: '#fef2f2'
              }}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

