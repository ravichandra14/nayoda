import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Briefcase, Code, AlertCircle, Loader2 } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { signInWithGoogle } from '../../utils/firebase';
import './AuthPages.css';

export function Register() {
  const navigate = useNavigate();
  const { register, googleLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [role, setRole] = useState('freelancer');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const res = await register(firstName, lastName, email, password, role);
    setIsLoading(false);
    if (res.success) {
      navigate(`/${role}`);
    } else {
      setError(res.message);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true);
    setError('');

    const firebaseRes = await signInWithGoogle();
    if (!firebaseRes.success) {
      setIsGoogleLoading(false);
      if (firebaseRes.message) setError(firebaseRes.message);
      return;
    }

    const res = await googleLogin(firebaseRes.user, role);
    setIsGoogleLoading(false);

    if (res.success && res.user) {
      navigate(`/${res.user.role}`);
    } else {
      setError(res.message || 'Google registration failed');
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1 className="auth-title">Create an account</h1>
        <p className="auth-subtitle">Join SkillSphere to {role === 'freelancer' ? 'find great gigs' : 'hire top talent'}</p>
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

      <div className="role-selector">
        <div 
          className={`role-card ${role === 'client' ? 'selected' : ''}`}
          onClick={() => setRole('client')}
        >
          <Briefcase className="role-icon" />
          <span className="role-title">I'm a Client</span>
          <span style={{ fontSize: '0.75rem', textAlign: 'center' }}>Hiring for a project</span>
        </div>
        <div 
          className={`role-card ${role === 'freelancer' ? 'selected' : ''}`}
          onClick={() => setRole('freelancer')}
        >
          <Code className="role-icon" />
          <span className="role-title">I'm a Freelancer</span>
          <span style={{ fontSize: '0.75rem', textAlign: 'center' }}>Looking for work</span>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleRegister}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Input 
            label="First Name"
            type="text" 
            placeholder="First"
            icon={<User size={18} />}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input 
            label="Last Name"
            type="text" 
            placeholder="Last"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>
        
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
          placeholder="Create a password"
          icon={<Lock size={18} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <div className="auth-options" style={{ marginBottom: '1rem' }}>
          <label className="remember-me">
            <input type="checkbox" required />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>
        </div>

        <Button type="submit" variant="primary" fullWidth isLoading={isLoading}>
          Create My Account
        </Button>
      </form>

      <div className="auth-divider">OR</div>

      <div className="social-auth">
        <button 
          type="button" 
          className="google-btn"
          onClick={handleGoogleSignUp}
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
          <span>{isGoogleLoading ? 'Connecting to Google...' : `Sign up with Google as ${role === 'client' ? 'Client' : 'Freelancer'}`}</span>
        </button>
      </div>

      <div className="auth-footer">
        Already have an account? 
        <Link to="/auth/login" className="auth-link">Log in</Link>
      </div>
    </div>
  );
}
