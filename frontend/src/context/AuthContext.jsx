import React, { createContext, useState, useEffect } from 'react';
import { loginUser, signupUser, verify2FA, resendOTP } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('provexa_token') || '');
  const [isAuth, setIsAuth] = useState(() => Boolean(localStorage.getItem('provexa_token')));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('provexa_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [authStep, setAuthStep] = useState(0); // 0: Credentials, 1: 2FA OTP Code
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingName, setPendingName] = useState('');

  useEffect(() => {
    if (token) {
      setIsAuth(true);
    } else {
      setIsAuth(false);
    }
  }, [token]);

  const loginStart = async (email, password) => {
    const res = await loginUser({ email, password });
    setPendingEmail(email);
    if (res.name) setPendingName(res.name);
    setAuthStep(1);
    return res;
  };

  const loginVerify = async (otpCode) => {
    const res = await verify2FA({ email: pendingEmail, otp_code: otpCode });
    if (res.access_token) {
      localStorage.setItem('provexa_token', res.access_token);
      setToken(res.access_token);
      const userData = res.user || { email: pendingEmail, name: pendingName || 'Candidate' };
      localStorage.setItem('provexa_user', JSON.stringify(userData));
      setUser(userData);
      setIsAuth(true);
      setAuthStep(0);
      return { ...userData, role: 'candidate' };
    }
    return null;
  };

  const registerStart = async (email, password, name = '') => {
    const res = await signupUser({ name: name || email.split('@')[0], email, password });
    setPendingEmail(email);
    setPendingName(name || email.split('@')[0]);
    setAuthStep(1);
    return res;
  };

  const registerVerify = async (otpCode) => {
    const res = await verify2FA({ email: pendingEmail, otp_code: otpCode });
    if (res.access_token) {
      localStorage.setItem('provexa_token', res.access_token);
      setToken(res.access_token);
      const userData = res.user || { email: pendingEmail, name: pendingName || 'Candidate' };
      localStorage.setItem('provexa_user', JSON.stringify(userData));
      setUser(userData);
      setIsAuth(true);
      setAuthStep(0);
      return { ...userData, role: 'candidate' };
    }
    return null;
  };

  const logout = () => {
    localStorage.removeItem('provexa_token');
    localStorage.removeItem('provexa_user');
    setToken('');
    setUser(null);
    setIsAuth(false);
    setAuthStep(0);
    setPendingEmail('');
    setPendingName('');
  };

  return (
    <AuthContext.Provider value={{
      isAuth,
      setIsAuth,
      user,
      setUser,
      authStep,
      setAuthStep,
      pendingEmail,
      loginStart,
      loginVerify,
      registerStart,
      registerVerify,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}
