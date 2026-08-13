import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, ArrowRight, X, RefreshCw, UserCheck } from 'lucide-react';
import { loginUser, signupUser, verify2FA, resendOTP } from '../services/api';

export default function LandingAuth({ isOpen, onClose, isAuth, setIsAuth, candidate, setCandidate }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState(isAuth ? 'verified' : 'login');
  const [name, setName] = useState(candidate?.name || '');
  const [email, setEmail] = useState(candidate?.email || '');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        const res = await signupUser({ name, email, password });
        setSuccessMsg(res.message || 'Verification code sent to your email.');
        setStep('2fa');
      } else {
        const res = await loginUser({ email, password });
        if (res.name && setCandidate) {
          setCandidate(prev => ({ ...prev, name: res.name, email }));
        }
        setSuccessMsg(res.message || '2FA OTP verification code sent to your email.');
        setStep('2fa');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await verify2FA({ email, otp_code: twoFactorCode });
      if (res.access_token) {
        localStorage.setItem('provexa_token', res.access_token);
      }
      if (res.user && setCandidate) {
        setCandidate(prev => ({
          ...prev,
          name: res.user.name || name || 'Candidate',
          email: res.user.email || email
        }));
      }
      setIsAuth(true);
      setStep('verified');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid or expired 2FA code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await resendOTP({ email });
      setSuccessMsg(res.message || 'Fresh 2FA code sent to your email.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            <span className="badge badge-mineral" style={{ marginBottom: '0.4rem' }}>VANTERIX Identity & NeonDB</span>
            <h2 style={{ fontSize: '1.65rem', margin: '0.2rem 0' }}>
              {step === 'verified' ? 'Authentication Complete' : isSignUp ? 'Create PROVEXA Account' : 'PROVEXA Authentication'}
            </h2>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>
              Secure 2FA-protected candidate intelligence workspace.
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stone-500)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Global Alert Messages */}
        {errorMsg && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            fontSize: '0.85rem',
            marginBottom: '1rem'
          }}>
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#166534',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            fontSize: '0.85rem',
            marginBottom: '1rem'
          }}>
            {successMsg}
          </div>
        )}

        {step === 'login' && (
          <form onSubmit={handleAuthSubmit}>
            {isSignUp && (
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Mohib Ali"
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                />
              </div>
            )}
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Work Email</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="name@company.com"
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
              <button 
                type="button" 
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-muted"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}
              >
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <span>Sending Code...</span> : (
                    <>
                      <span>{isSignUp ? 'Sign Up & Get 2FA' : 'Continue to 2FA'}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

        {step === '2fa' && (
          <form onSubmit={handleVerify2FA}>
            <div style={{
              backgroundColor: 'var(--paper-50)',
              border: '1px solid var(--paper-200)',
              borderRadius: 'var(--radius-sm)',
              padding: '1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <ShieldCheck size={26} color="var(--mineral-700)" />
              <div style={{ fontSize: '0.85rem' }}>
                <strong>Two-Factor Email Code Sent</strong>
                <p className="text-muted" style={{ margin: '0.2rem 0 0' }}>
                  Enter the 6-digit authentication code sent to <strong>{email}</strong>.
                </p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'center', display: 'block' }}>6-Digit 2FA Verification Code</label>
              <input 
                type="text" 
                className="form-input font-mono" 
                style={{ letterSpacing: '0.3em', fontSize: '1.35rem', textAlign: 'center', maxWidth: '280px', margin: '0 auto', display: 'block' }} 
                value={twoFactorCode} 
                placeholder="123456"
                onChange={(e) => setTwoFactorCode(e.target.value)} 
                maxLength={6}
                required 
              />
            </div>

            <div style={{ textAlign: 'center', margin: '1rem 0 0.5rem' }}>
              <button 
                type="button" 
                onClick={handleResendOTP} 
                disabled={loading}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--mineral-700)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <RefreshCw size={12} />
                <span>Resend Code to Email</span>
              </button>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" onClick={() => setStep('login')} className="btn-secondary">Back to Login</button>
              <button type="submit" className="btn-primary" disabled={loading}>
                <CheckCircle2 size={16} />
                <span>{loading ? 'Verifying...' : 'Verify & Unlock Portal'}</span>
              </button>
            </div>
          </form>
        )}

        {step === 'verified' && (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <UserCheck size={48} color="var(--mineral-700)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Authenticated & Verified</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Logged in as <strong>{name || candidate?.name || email}</strong>. All evidence analysis, interview state, and course progress are synced to NeonDB.
            </p>
            <button onClick={onClose} className="btn-primary" style={{ margin: '0 auto' }}>
              Proceed to Candidate Hub
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
