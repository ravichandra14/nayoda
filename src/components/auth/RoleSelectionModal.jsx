import React, { useState } from 'react';
import { Briefcase, Code, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function RoleSelectionModal({ isOpen, googleUser, onSelectRole, onClose, isLoading }) {
  const [selectedRole, setSelectedRole] = useState('freelancer');

  if (!isOpen || !googleUser) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSelectRole(selectedRole);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl, 16px)',
        width: '100%',
        maxWidth: '480px',
        padding: '2rem',
        boxShadow: 'var(--shadow-xl)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.25rem 0.75rem',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            color: 'var(--color-primary)',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 600,
            marginBottom: '0.75rem'
          }}>
            <ShieldCheck size={14} />
            <span>Step 2 of 2: Select Account Type</span>
          </div>

          <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--color-text-base)', marginBottom: '0.25rem' }}>
            Welcome to SkillSphere!
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Signed in as <strong>{googleUser.email}</strong>. How will you be using the platform?
          </p>
        </div>

        {/* User preview badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          backgroundColor: 'var(--color-bg-subtle)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)'
        }}>
          <img 
            src={googleUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} 
            alt={googleUser.name} 
            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-base)' }}>{googleUser.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{googleUser.email}</div>
          </div>
          <UserCheck size={18} style={{ color: 'var(--color-success)' }} />
        </div>

        {/* Role options */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div 
              onClick={() => setSelectedRole('client')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: '1.25rem 1rem',
                borderRadius: 'var(--radius-lg)',
                border: `2px solid ${selectedRole === 'client' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                backgroundColor: selectedRole === 'client' ? 'rgba(99, 102, 241, 0.06)' : 'var(--color-bg-surface)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Briefcase size={28} style={{ color: selectedRole === 'client' ? 'var(--color-primary)' : 'var(--color-text-muted)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-text-base)', marginBottom: '0.25rem' }}>Client</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>I want to hire freelancers & post jobs</div>
            </div>

            <div 
              onClick={() => setSelectedRole('freelancer')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: '1.25rem 1rem',
                borderRadius: 'var(--radius-lg)',
                border: `2px solid ${selectedRole === 'freelancer' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                backgroundColor: selectedRole === 'freelancer' ? 'rgba(99, 102, 241, 0.06)' : 'var(--color-bg-surface)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Code size={28} style={{ color: selectedRole === 'freelancer' ? 'var(--color-primary)' : 'var(--color-text-muted)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-text-base)', marginBottom: '0.25rem' }}>Freelancer</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>I want to find work & submit proposals</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading} style={{ flex: 1 }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading} style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <span>Continue as {selectedRole === 'client' ? 'Client' : 'Freelancer'}</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
