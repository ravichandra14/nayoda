import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle, Lock } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import './AuthPages.css';

export function VerifyEmail() {
  return (
    <div className="auth-card" style={{ textAlign: 'center' }}>
      <div className="auth-header">
        <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', color: 'var(--color-success)', marginBottom: '1.5rem' }}>
          <Mail size={48} />
        </div>
        <h1 className="auth-title">Verify your email</h1>
        <p className="auth-subtitle">We've sent a verification link to your email address.</p>
      </div>

      <div style={{ margin: '2rem 0' }}>
        <p style={{ color: 'var(--color-text-base)', fontWeight: '500' }}>you@example.com</p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '1rem' }}>
          Click the link in the email to activate your account. If you don't see it, check your spam folder.
        </p>
      </div>

      <Button variant="primary" fullWidth icon={<ArrowRight size={18} />}>
        Open Email App
      </Button>

      <div className="auth-footer">
        Didn't receive the email? 
        <button className="auth-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit' }}>
          Click to resend
        </button>
      </div>
    </div>
  );
}

export function ResetPassword() {
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 1000);
  };

  if (isSent) {
    return (
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-header">
          <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', color: 'var(--color-success)', marginBottom: '1.5rem' }}>
            <CheckCircle size={48} />
          </div>
          <h1 className="auth-title">Check your inbox</h1>
          <p className="auth-subtitle">We've sent password reset instructions to your email.</p>
        </div>
        <div style={{ marginTop: '2rem' }}>
          <Link to="/auth/login">
            <Button variant="primary" fullWidth>Return to Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1 className="auth-title">Reset your password</h1>
        <p className="auth-subtitle">Enter your email and we'll send you a link to reset your password.</p>
      </div>

      <form className="auth-form" onSubmit={handleReset}>
        <Input 
          label="Email Address"
          type="email" 
          placeholder="you@example.com"
          icon={<Mail size={18} />}
          required
        />
        
        <Button type="submit" variant="primary" fullWidth isLoading={isLoading} style={{ marginTop: '1rem' }}>
          Send Reset Link
        </Button>
      </form>

      <div className="auth-footer">
        <Link to="/auth/login" className="auth-link" style={{ marginLeft: 0 }}>
          ← Back to Log in
        </Link>
      </div>
    </div>
  );
}
