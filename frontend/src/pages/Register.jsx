import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

const S = {
  page:      { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--paper-50, #f7f5ef)', padding:'40px 16px' },
  frame:     { display:'flex', width:'100%', maxWidth:1060, borderRadius:24, overflow:'hidden', boxShadow:'0 30px 80px rgba(23,23,21,0.12), 0 4px 16px rgba(23,23,21,0.06)', minHeight:620, border:'1px solid var(--paper-200, #dedcd2)' },
  left:      { width:480, flexShrink:0, background:'#FFFFFF', padding:'52px 56px', display:'flex', flexDirection:'column', justifyContent:'center' },
  right:     { flex:1, background:'linear-gradient(145deg, #171715 0%, #22221F 45%, #315C4A 100%)', position:'relative', overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:52, color:'white' },
  input:     { width:'100%', padding:'12px 16px', borderRadius:10, border:'1.5px solid var(--paper-200, #dedcd2)', fontSize:14.5, background:'#FFFFFF', color:'#171715', outline:'none', fontFamily:'inherit', boxSizing:'border-box' },
  btn:       { width:'100%', background:'var(--mineral-700, #315C4A)', color:'white', padding:14, borderRadius:999, border:'none', fontWeight:700, fontSize:15.5, cursor:'pointer', boxShadow:'0 6px 20px rgba(49,92,74,0.28)', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontFamily:'inherit' },
  label:     { fontSize:13, fontWeight:600, color:'#171715', display:'block', marginBottom:8 },
  pill:      { position:'absolute', background:'rgba(255,255,255,0.12)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,0.20)', borderRadius:999, padding:'9px 18px 9px 14px', fontSize:13, fontWeight:600, color:'white', display:'flex', alignItems:'center', gap:9, whiteSpace:'nowrap', zIndex:3 },
  dot:       (bg) => ({ width:8, height:8, borderRadius:'50%', background:bg, flexShrink:0 }),
  blob:      (w,h,bg,top,right,bottom,left) => ({ position:'absolute', width:w, height:h, borderRadius:'50%', background:bg, top, right, bottom, left, pointerEvents:'none' }),
  errorBox:  { background:'#fef2f2', border:'1px solid #fbd5d5', borderRadius:10, padding:'10px 14px', fontSize:13.5, color:'#dc2626', marginBottom:16 },
  fieldWrap: (mb) => ({ marginBottom: mb || 18 }),
};

export default function Register({ onSwitchToLogin }) {
  const { registerStart, registerVerify, authStep } = useContext(AuthContext);
  const [name, setName]                 = useState('');
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [otp, setOtp]                   = useState('');
  const [error, setError]               = useState('');
  const [submitting, setSubmitting]     = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setError('');
    if (authStep === 0 && !acceptedTerms) { 
      setError('You must accept the Terms and Conditions to register.'); 
      return; 
    }
    setSubmitting(true);
    try {
      if (authStep === 0) {
        await registerStart(email, password, name);
      } else { 
        await registerVerify(otp); 
      }
    } catch (err) { 
      setError(err.message || err.response?.data?.detail || 'Registration failed.'); 
    } finally { 
      setSubmitting(false); 
    }
  };

  return (
    <div style={S.page}>
      <div style={S.frame}>
        {/* LEFT */}
        <div style={S.left}>
          <div style={{ marginBottom:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
              <span className="font-serif" style={{ fontSize:'1.75rem', fontWeight:700, color:'var(--ink-950, #171715)' }}>PROVEXA</span>
              <span className="badge badge-mineral">Sign Up</span>
            </div>
            <div style={{ fontSize:'0.75rem', color:'var(--stone-500, #8a877d)', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:2 }}>
              From potential to proof • By <strong>VANTERIX</strong>
            </div>
          </div>

          <h1 style={{ fontSize:26, fontWeight:800, color:'#171715', letterSpacing:'-0.025em', marginBottom:6 }}>
            {authStep === 0 ? 'Create your account' : 'Verify your email'}
          </h1>
          <p style={{ fontSize:14, color:'var(--stone-500, #8a877d)', marginBottom:26, lineHeight:1.55, display:'flex', alignItems:'center', gap:6 }}>
            {authStep === 0
              ? <><Sparkles size={15} style={{ color:'var(--mineral-700, #315c4a)', flexShrink:0 }} />Start analyzing your evidence with AI</>
              : 'Enter the 6-digit verification code sent to your email.'
            }
          </p>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column' }}>
            {error && <div style={S.errorBox}>{error}</div>}

            {authStep === 0 ? (
              <>
                <div style={S.fieldWrap(14)}>
                  <label style={S.label}>Full Name</label>
                  <input 
                    type="text" 
                    required 
                    style={S.input} 
                    placeholder="e.g. Mohib Ali" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                  />
                </div>
                <div style={S.fieldWrap(14)}>
                  <label style={S.label}>Work Email address</label>
                  <input 
                    type="email" 
                    required 
                    style={S.input} 
                    placeholder="you@company.com" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                  />
                </div>
                <div style={S.fieldWrap(14)}>
                  <label style={S.label}>Password</label>
                  <input 
                    type="password" 
                    required 
                    style={S.input} 
                    placeholder="At least 8 characters" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>
                <div style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:20 }}>
                  <input 
                    id="terms" 
                    type="checkbox" 
                    checked={acceptedTerms} 
                    onChange={e => setAcceptedTerms(e.target.checked)} 
                    style={{ marginTop:3, width:15, height:15, cursor:'pointer', accentColor:'var(--mineral-700, #315c4a)' }} 
                  />
                  <label htmlFor="terms" style={{ fontSize:13, color:'var(--stone-500, #8a877d)', cursor:'pointer', lineHeight:1.45 }}>
                    I agree with the <strong>Terms and Conditions</strong>
                  </label>
                </div>
              </>
            ) : (
              <div style={S.fieldWrap(22)}>
                <label style={S.label}>Verification Code</label>
                <div style={{ position:'relative' }}>
                  <ShieldCheck size={18} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--mineral-700, #315c4a)' }} />
                  <input 
                    type="text" 
                    required 
                    autoFocus 
                    inputMode="numeric" 
                    maxLength={6} 
                    style={{ ...S.input, paddingLeft:42, letterSpacing:'0.3em', fontFamily:'monospace', textAlign:'center', fontSize:'1.2rem' }} 
                    placeholder="123456" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)} 
                  />
                </div>
              </div>
            )}

            <button type="submit" disabled={submitting} style={{ ...S.btn, opacity: submitting ? 0.75 : 1 }}>
              {submitting
                ? <span style={{ width:18,height:18,border:'2.5px solid rgba(255,255,255,0.35)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.8s linear infinite',display:'inline-block' }} />
                : <>{authStep === 0 ? 'Sign up' : 'Verify & Log in'} <ArrowRight size={16} /></>
              }
            </button>
          </form>

          {authStep === 0 && (
            <p style={{ textAlign:'center', marginTop:22, fontSize:13.5, color:'var(--stone-500, #8a877d)' }}>
              Already have an account?{' '}
              <button 
                type="button"
                onClick={onSwitchToLogin} 
                style={{ color:'var(--mineral-700, #315c4a)', fontWeight:700, border:'none', background:'none', cursor:'pointer', textDecoration:'underline', fontSize:'13.5px' }}
              >
                Sign in
              </button>
            </p>
          )}
        </div>

        {/* RIGHT — PROVEXA Gradient Panel */}
        <div style={S.right}>
          <div style={S.blob(480,480,'radial-gradient(circle,rgba(255,255,255,0.12),transparent 68%)',-210,undefined,undefined,-90)} />
          <div style={S.blob(340,340,'radial-gradient(circle,rgba(49,92,74,0.35),transparent 65%)',60,undefined,undefined,-90)} />

          <div style={{ ...S.pill, top:138, right:48 }}><span style={S.dot('#3F705B')} />GitHub &amp; Portfolio Parser</div>
          <div style={{ ...S.pill, top:234, left:40 }}><span style={S.dot('#10b981')} />AI-Powered Readiness</div>

          <div style={{ position:'relative', zIndex:2 }}>
            <div style={{ width:44, height:4, background:'var(--mineral-700, #315c4a)', borderRadius:999, marginBottom:22 }} />
            <h2 style={{ fontSize:38, fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.15, marginBottom:16 }}>
              Your evidence,<br />finally<br />validated.
            </h2>
            <p style={{ fontSize:14.5, opacity:0.88, lineHeight:1.65, maxWidth:350 }}>
              Connect your GitHub and resume evidence to let PROVEXA automatically map every capability to job opportunities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
