import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import './AuthScreens.css';

const EyeIcon = ({ open }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </>
    )}
  </svg>
);

export function LoginScreen() {
  const { setAuthScreen, login, authError } = useApp();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await login({ email: normalizedEmail, password });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo-block">
        <h1 className="auth-logo">Curate.ai</h1>
        <p className="auth-tagline">Your perfect cup, curated</p>
      </div>
      <div className="auth-form">
        <div className="field-group">
          <label className="field-label">Email</label>
          <input className="field-input" type="email" placeholder="your@email.com"
            value={email} onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()} />
        </div>
        <div className="field-group">
          <label className="field-label">Password</label>
          <div className="password-wrap">
            <input className="field-input" type={showPass ? 'text' : 'password'}
              placeholder="••••••••" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            <button className="eye-btn" onClick={() => setShowPass(v => !v)}>
              <EyeIcon open={showPass} />
            </button>
          </div>
          <span className="forgot-link">Forgot password?</span>
        </div>
      </div>
      {authError ? <p className="auth-error">{authError}</p> : null}
      <button
        className="btn-primary"
        onClick={() => void handleLogin()}
        disabled={isSubmitting || !email.trim() || !password}
      >
        {isSubmitting ? 'Logging In...' : 'Log In'}
      </button>
      <p className="auth-switch">
        Don't have an account?{' '}
        <span className="auth-link" onClick={() => setAuthScreen('signup')}>Sign up</span>
      </p>
    </div>
  );
}

export function SignupScreen() {
  const { setAuthScreen, signup, authError } = useApp();
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignup = async () => {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await signup({ name: normalizedName, email: normalizedEmail, password });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen">
      <button className="auth-back" onClick={() => setAuthScreen('login')}>←</button>
      <h2 className="auth-title">Create Account</h2>
      <div className="auth-form">
        <div className="field-group">
          <label className="field-label">Name</label>
          <input className="field-input" type="text" placeholder="Your name"
            value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Email</label>
          <input className="field-input" type="email" placeholder="your@email.com"
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Password</label>
          <div className="password-wrap">
            <input className="field-input" type={showPass ? 'text' : 'password'}
              placeholder="At least 8 characters" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSignup()} />
            <button className="eye-btn" onClick={() => setShowPass(v => !v)}>
              <EyeIcon open={showPass} />
            </button>
          </div>
        </div>
      </div>
      {authError ? <p className="auth-error">{authError}</p> : null}
      <button
        className="btn-primary"
        onClick={() => void handleSignup()}
        disabled={isSubmitting || !email.trim() || !password}
      >
        {isSubmitting ? 'Creating...' : 'Create Account'}
      </button>
      <p className="auth-switch">
        Already have an account?{' '}
        <span className="auth-link" onClick={() => setAuthScreen('login')}>Log in</span>
      </p>
    </div>
  );
}
