import React, { useState } from 'react';
import { Award, CheckCircle2, Shield, X, ArrowRight, Zap } from 'lucide-react';

export default function SubscriptionDemo({ isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <span className="badge badge-ochre" style={{ marginBottom: '0.4rem' }}>VANTERIX Pro Pass</span>
            <h2 style={{ fontSize: '1.75rem', margin: '0.2rem 0' }}>PROVEXA Pro Readiness</h2>
            <p className="text-muted" style={{ fontSize: '0.88rem' }}>
              Unlimited AI Interview Arena sessions, GitHub evidence verification, and tailored resume exports.
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stone-500)' }}>
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <CheckCircle2 size={48} color="var(--mineral-700)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Pro Readiness Pass Activated</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Simulated payment confirmed. Your candidate account has unlimited evidence analysis access.
            </p>
            <button onClick={onClose} className="btn-primary" style={{ margin: '0 auto' }}>
              Return to Workspace
            </button>
          </div>
        ) : (
          <div>
            <div style={{
              backgroundColor: 'var(--paper-50)',
              border: '1px solid var(--paper-200)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 600 }}>Pro Career Pass</span>
                <span className="font-serif" style={{ fontSize: '1.75rem', color: 'var(--mineral-700)' }}>
                  $29 <span style={{ fontSize: '0.85rem', color: 'var(--stone-500)', fontFamily: 'var(--font-sans)' }}>/ month</span>
                </span>
              </div>

              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--ink-700)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>Unlimited Job-Specific AI Interview Arena rounds</li>
                <li>Deep multi-repository GitHub evidence parsing</li>
                <li>Personalized gap learning sprint generation</li>
                <li>Evidence-backed tailored resume PDF exports</li>
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" onClick={onClose} className="btn-secondary">Close</button>
              <button type="button" onClick={handleCheckout} className="btn-primary" disabled={loading}>
                <Zap size={16} />
                <span>{loading ? 'Processing Demo Payment...' : 'Confirm Demo Pass Activation'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
