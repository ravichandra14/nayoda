import React, { useState, useEffect } from 'react';
import { Star, MapPin, CheckCircle, MessageSquare, Briefcase, Award, Link as LinkIcon } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { api } from '../../utils/api';
import './ClientPages.css';

export function FreelancerProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await api.auth.getUser(id);
        setProfile(data);
      } catch (error) {
        console.error('Failed to load freelancer profile:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) {
      loadProfile();
    }
  }, [id]);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Freelancer Profile Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>We couldn't retrieve the profile data for this professional.</p>
        <Link to="/client"><Button variant="primary">Go to Dashboard</Button></Link>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'FL';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '2rem' }}>
      {/* Left Sidebar - Profile Info */}
      <div style={{ width: '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Card>
          <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderBottom: '1px solid var(--color-border)' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--color-bg-subtle)', border: '4px solid var(--color-primary-light)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '2rem', color: 'var(--color-text-muted)' }}>{getInitials(profile.name)}</span>
              )}
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
              {profile.name} <CheckCircle size={20} color="var(--color-success)" />
            </h1>
            <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{profile.title || 'Independent Professional'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
              <MapPin size={16} /> {profile.location}
            </div>
          </div>
          
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Hourly Rate</span>
              <span style={{ fontWeight: 600, fontSize: '1.125rem' }}>{profile.rate || '$50/hr'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Job Success</span>
              <span style={{ fontWeight: 600 }}>{profile.successRate || '98%'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Rating</span>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Star size={16} fill="#F59E0B" color="#F59E0B" /> {profile.rating || '5.0'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Total Earned</span>
              <span style={{ fontWeight: 600 }}>{profile.earned || '$10k+'}</span>
            </div>
          </div>

          <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Button variant="primary" fullWidth>Invite to Job</Button>
            <Button variant="outline" fullWidth icon={<MessageSquare size={16} />}>Send Message</Button>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>About</h2>
          </CardHeader>
          <CardContent>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'var(--color-text-base)' }}>
              {profile.bio || 'No biography details provided yet.'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Skills</h2>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {profile.skills && profile.skills.map((skill, index) => (
                <div key={index} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontWeight: 500 }}>{skill}</span>
                </div>
              ))}
              {(!profile.skills || profile.skills.length === 0) && (
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No skills listed.</span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Portfolio</h2>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ aspectRatio: '4/3', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>Project {i}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
