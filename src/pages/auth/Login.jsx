import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { signInWithGoogle } from '../../utils/firebase';
import { RoleSelectionModal } from '../../components/auth/RoleSelectionModal';
import './AuthPages.css';

export function Login() {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // 2-Step Auth State for New Google Users
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    const res = await login(email, password);
    setIsLoading(false);
    if (res.success) {
      navigate(`/${res.user.role}`);
    } else {
      setError(res.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setError('');

    const firebaseRes = await signInWithGoogle();
    if (!firebaseRes.success) {
      setIsGoogleLoading(false);
      if (firebaseRes.message) setError(firebaseRes.message);
      return;
    }

    const res = await googleLogin(firebaseRes.user);
    setIsGoogleLoading(false);

    if (!res.success) {
      setError(res.message || 'Google authentication failed');
      return;
    }

    if (res.isNewUser) {
      setPendingGoogleUser(res.pendingUser || firebaseRes.user);
      setShowRoleModal(true);
    } else {
      navigate(`/${res.user.role}`);
    }
  };

  const handleRoleSelected = async (selectedRole) => {
    if (!pendingGoogleUser) return;
    setIsGoogleLoading(true);
    setError('');

    const res = await googleLogin(pendingGoogleUser, selectedRole);
    setIsGoogleLoading(false);

    if (res.success && res.user) {
      setShowRoleModal(false);
      navigate(`/${res.user.role}`);
    } else {
      setError(res.message || 'Failed to complete registration');
    }
  };

  const handleQuickLogin = async (quickEmail) => {
    setEmail(quickEmail);
    setPassword('password123');
    setIsLoading(true);
    setError('');

    const res = await login(quickEmail, 'password123');
    setIsLoading(false);
    if (res.success) {
      navigate(`/${res.user.role}`);
    } else {
      setError(res.message);
    }
  };

  const mockProfiles = [
    { name: 'Alex Mercer', email: 'alex.mercer@skillsphere.com', role: 'Freelancer', desc: 'React Dev' },
    { name: 'Elena Rodriguez', email: 'elena.rodriguez@skillsphere.com', role: 'Freelancer', desc: 'SEO Writer' },
    { name: 'Sarah Jenkins', email: 'sarah.jenkins@techcorp.com', role: 'Client', desc: 'TechCorp Inc.' },
    { name: 'Emma Watson', email: 'emma.watson@retailgroup.com', role: 'Client', desc: 'RetailGroup Ltd (Completed)' },
    { name: 'John Doe', email: 'john.doe@startupx.com', role: 'Client', desc: 'StartupX' },
    { name: 'SkillSphere Admin', email: 'admin@skillsphere.com', role: 'Admin', desc: 'Platform Mediator' },
  ];

  return (
    <div className="auth-card-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Log in to your SkillSphere account</p>
        </div>

        {error && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            backgroundColor: 'rgba(239, 68, 68, 0.1)', 
            color: 'var(--color-danger)', 
            padding: '0.75rem 1rem', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: '1rem',
            fontSize: '0.875rem' 
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleLogin}>
          <Input 
            label="Email Address"
            type="email" 
            placeholder="you@example.com"
            icon={<Mail size={18} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <Input 
            label="Password"
            type="password" 
            placeholder="••••••••"
            icon={<Lock size={18} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <div className="auth-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/auth/reset-password" className="forgot-link">Forgot password?</Link>
          </div>

          <Button type="submit" variant="primary" fullWidth isLoading={isLoading}>
            Log In
          </Button>
        </form>

        <div className="auth-divider">OR</div>

        <div className="social-auth">
          <button 
            type="button" 
            className="google-btn" 
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
          >
            {isGoogleLoading ? (
              <Loader2 size={18} className="spin-animation" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <svg className="google-icon" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>
        </div>

        <div className="auth-footer">
          Don't have an account? 
          <Link to="/auth/register" className="auth-link">Sign up</Link>
        </div>
      </div>

      {/* Step 2 Role Selection Modal */}
      <RoleSelectionModal
        isOpen={showRoleModal}
        googleUser={pendingGoogleUser}
        onSelectRole={handleRoleSelected}
        onClose={() => setShowRoleModal(false)}
        isLoading={isGoogleLoading}
      />

      {/* Quick Login Assistants */}
      <div className="quick-login-panel" style={{
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        width: '100%',
        maxWidth: '450px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-base)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span>🔑</span> Quick Login Accounts (Demo Profiles)
        </h3>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
          Click any card to instantly log in as that mock user:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {mockProfiles.map(p => (
            <button 
              key={p.email} 
              onClick={() => handleQuickLogin(p.email)}
              style={{
                background: 'var(--color-bg-subtle)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-primary)';
                e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.backgroundColor = 'var(--color-bg-subtle)';
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--color-text-base)', display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                <span>{p.name}</span>
                <ArrowRight size={12} style={{ opacity: 0.5 }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 500 }}>{p.role}</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)' }}>{p.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
