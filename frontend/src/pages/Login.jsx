import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';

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
  ring:      (w,h,top,right,bottom,left) => ({ position:'absolute', width:w, height:h, borderRadius:'50%', border:'1px solid rgba(255,255,255,0.11)', top, right, bottom, left, pointerEvents:'none' }),
  errorBox:  { background:'#fef2f2', border:'1px solid #fbd5d5', borderRadius:10, padding:'10px 14px', fontSize:13.5, color:'#dc2626', marginBottom:16 },
  fieldWrap: (mb) => ({ marginBottom: mb || 18 }),
};

export default function Login({ onSwitchToRegister }) {
  const { loginStart, loginVerify, authStep } = useContext(AuthContext);
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [otp, setOtp]             = useState('');
  const [error, setError]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAppeal, setShowAppeal] = useState(false);
  const [appealReason, setAppealReason] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setError(''); 
    setSubmitting(true);
    try {
      if (authStep === 0) {
        await loginStart(email, password);
      } else {
        await loginVerify(otp);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setShowAppeal(true);
      } else {
        setError(err.message || err.response?.data?.detail || 'Login failed. Please check your credentials.');
      }
    } finally { 
      setSubmitting(false); 
    }
  };

  if (showAppeal) return (
    <div style={{ ...S.page }}>
      <div style={{ background:'white', borderRadius:20, padding:36, maxWidth:460, width:'100%', border:'1.5px solid #fbd5d5', boxShadow:'0 8px 24px rgba(20,30,80,0.10)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
          <div style={{ width:40,height:40,borderRadius:10,background:'#fef2f2',display:'flex',alignItems:'center',justifyContent:'center' }}>
            <AlertTriangle size={20} style={{ color:'#dc2626' }} />
          </div>
          <h2 style={{ fontSize:20, fontWeight:800, color:'#dc2626', margin:0 }}>Account suspended</h2>
        </div>
        <p style={{ fontSize:14, color:'#5b6178', lineHeight:1.6, marginBottom:16 }}>
          Your account ({email}) has been suspended. Please contact PROVEXA Security Support.
        </p>
        <textarea rows={4} style={{ ...S.input, resize:'none', marginBottom:16 }} placeholder="If you believe this is a mistake, explain here…" value={appealReason} onChange={e => setAppealReason(e.target.value)} />
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => setShowAppeal(false)} style={{ flex:1, padding:12, borderRadius:999, border:'none', background:'#dc2626', color:'white', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit' }}>Submit appeal</button>
          <button onClick={() => setShowAppeal(false)} style={{ padding:'12px 20px', borderRadius:999, border:'1px solid #e8eaf4', background:'white', color:'#0c1230', fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.frame}>
        {/* LEFT */}
        <div style={S.left}>
          <div style={{ marginBottom:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
              <span className="font-serif" style={{ fontSize:'1.75rem', fontWeight:700, color:'var(--ink-950, #171715)' }}>PROVEXA</span>
              <span className="badge badge-mineral">2FA Enforced</span>
            </div>
            <div style={{ fontSize:'0.75rem', color:'var(--stone-500, #8a877d)', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:2 }}>
              From potential to proof • By <strong>VANTERIX</strong>
            </div>
          </div>

          <h1 style={{ fontSize:26, fontWeight:800, color:'#171715', letterSpacing:'-0.025em', marginBottom:6 }}>
            {authStep === 0 ? 'Welcome back' : 'Security verification'}
          </h1>
          <p style={{ fontSize:14, color:'var(--stone-500, #8a877d)', marginBottom:28, lineHeight:1.55 }}>
            {authStep === 0 ? 'Sign in to access your candidate intelligence workspace.' : `Enter the 6-digit code sent to your email.`}
          </p>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column' }}>
            {error && <div style={S.errorBox}>{error}</div>}

            {authStep === 0 ? (
              <>
                <div style={S.fieldWrap(16)}>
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
                <div style={S.fieldWrap(16)}>
                  <label style={S.label}>Password</label>
                  <input 
                    type="password" 
                    required 
                    style={S.input} 
                    placeholder="••••••••••••" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <div style={S.fieldWrap(22)}>
                <label style={S.label}>6-Digit 2FA Code</label>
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
                : <>{authStep === 0 ? 'Continue to 2FA' : 'Verify & Unlock Portal'} <ArrowRight size={16} /></>
              }
            </button>
          </form>

          {authStep === 0 && (
            <p style={{ textAlign:'center', marginTop:22, fontSize:13.5, color:'var(--stone-500, #8a877d)' }}>
              Don&apos;t have an account?{' '}
              <button 
                type="button"
                onClick={onSwitchToRegister} 
                style={{ color:'var(--mineral-700, #315c4a)', fontWeight:700, border:'none', background:'none', cursor:'pointer', textDecoration:'underline', fontSize:'13.5px' }}
              >
                Register now
              </button>
            </p>
          )}
        </div>

        {/* RIGHT — PROVEXA Gradient Panel */}
        <div style={S.right}>
          <div style={S.blob(480,480,'radial-gradient(circle,rgba(255,255,255,0.12),transparent 68%)',-210,undefined,undefined,-90)} />
          <div style={S.blob(340,340,'radial-gradient(circle,rgba(49,92,74,0.35),transparent 65%)',60,undefined,undefined,-90)} />

          <div style={{ ...S.pill, top:138, right:48 }}><span style={S.dot('#3F705B')} />NeonDB PostgreSQL Sync</div>
          <div style={{ ...S.pill, top:234, left:40 }}><span style={S.dot('#10b981')} />2FA Email Enforced</div>

          <div style={{ position:'relative', zIndex:2 }}>
            <div style={{ width:44, height:4, background:'var(--mineral-700, #315c4a)', borderRadius:999, marginBottom:22 }} />
            <h2 style={{ fontSize:38, fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.15, marginBottom:16 }}>
              From potential<br />to verified<br />proof.
            </h2>
            <p style={{ fontSize:14.5, opacity:0.88, lineHeight:1.65, maxWidth:350 }}>
              PROVEXA builds an evidence-backed model of your capabilities, evaluates job fit, and generates targeted upskilling sprints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
