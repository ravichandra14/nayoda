import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import './AuthLayout.css';

export function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-container">
        <div className="auth-brand">
          <Link to="/" className="brand-logo">
            <Briefcase size={32} className="brand-icon" />
            <span>SkillSphere</span>
          </Link>
          <p className="brand-tagline">The intelligent hyperlocal freelance ecosystem.</p>
        </div>
        <div className="auth-card-wrapper">
          <Outlet />
        </div>
      </div>
      <div className="auth-background">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
      </div>
    </div>
  );
}
