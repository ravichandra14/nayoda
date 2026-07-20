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
  const [userReviews, setUserReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await api.auth.getUser(id);
        setProfile(data);
        try {
          const reviewsData = await api.reviews.getForUser(id);
          setUserReviews(reviewsData || []);
        } catch (err) {
          console.error('Failed to load user reviews:', err.message);
        }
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

  const avgRatingDisplay = profile.rating || 5.0;
  const reviewCountDisplay = userReviews.length > 0 ? userReviews.length : (profile.reviews || 0);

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
              <span style={{ color: 'var(--color-text-muted)' }}>Hourly Salary / Rate</span>
              <span style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--color-primary)' }}>
                {profile.hourlyRate ? (profile.hourlyRate.includes('hr') ? profile.hourlyRate : `${profile.hourlyRate} / hr`) : '₹1,500 / hr'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Job Success</span>
              <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                {profile.jobsCompleted ? `${profile.jobsCompleted} Projects Completed` : '98% Success'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Overall Rating</span>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Star size={16} fill="#F59E0B" color="#F59E0B" /> {avgRatingDisplay} <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 400 }}>({reviewCountDisplay})</span>
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Total Earned</span>
              <span style={{ fontWeight: 600 }}>{profile.totalEarned || profile.earned || '₹0'}</span>
            </div>
          </div>

          <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Button variant="primary" fullWidth>Invite to Job</Button>
            <Button variant="outline" fullWidth icon={<MessageSquare size={16} />}>Send Message</Button>
            
            {profile.resume && (
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', marginTop: '0.5rem' }}>
                <Button variant="secondary" fullWidth icon={<FileText size={16} />}>
                  📄 View Resume ({profile.resumeName ? profile.resumeName.split('.').pop().toUpperCase() : 'PDF'})
                </Button>
              </a>
            )}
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

        {/* Individual Project Ratings & Reviews */}
        <Card>
          <CardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Work History & Project Ratings</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
              <Star size={18} fill="#F59E0B" color="#F59E0B" />
              <span>{avgRatingDisplay}</span>
              <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>({reviewCountDisplay} project reviews)</span>
            </div>
          </CardHeader>
          <CardContent>
            {userReviews.length === 0 ? (
              <div style={{ color: 'var(--color-text-muted)', padding: '1rem 0', fontSize: '0.875rem' }}>
                No completed project reviews submitted yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {userReviews.map((rev) => (
                  <div key={rev._id} style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-base)' }}>
                          {rev.projectId?.title || 'Project Engagement'}
                        </h4>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>
                          Reviewed by <strong style={{ color: 'var(--color-text-base)' }}>{rev.reviewerId?.name || 'Client'}</strong> • {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.15rem', alignItems: 'center' }}>
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} size={14} fill={s <= rev.rating ? "#F59E0B" : "none"} color="#F59E0B" />
                        ))}
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', marginLeft: '0.35rem' }}>{rev.rating}.0</span>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.5, color: 'var(--color-text-base)', fontStyle: 'italic', backgroundColor: 'var(--color-bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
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

        {/* Resume / CV Section */}
        {profile.resume && (
          <Card>
            <CardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} color="var(--color-primary)" /> Resume / CV Document
              </h2>
            </CardHeader>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FileText size={28} color="var(--color-primary)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{profile.resumeName || 'Freelancer_Resume.pdf'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>Verified document hosted on Cloudinary</div>
                  </div>
                </div>
                <a href={profile.resume} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                  <Button variant="primary" size="sm" icon={<LinkIcon size={14} />}>
                    Open Resume Document
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Portfolio Projects & Links */}
        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={20} color="var(--color-primary)" /> Portfolio Projects & Links
            </h2>
          </CardHeader>
          <CardContent>
            {profile.portfolio && profile.portfolio.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {profile.portfolio.map((item, i) => (
                  <a 
                    key={i} 
                    href={item.link || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ 
                      padding: '1.25rem', 
                      border: '1px solid var(--color-border)', 
                      borderRadius: 'var(--radius-md)', 
                      backgroundColor: 'var(--color-bg-subtle)', 
                      textDecoration: 'none', 
                      color: 'inherit',
                      display: 'flex',
                      flexDirection: 'column',
                      justify: 'space-between',
                      transition: 'border-color 0.2s ease'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-primary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <LinkIcon size={16} /> {item.title}
                      </div>
                      {item.description && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-base)', margin: '0 0 0.75rem 0', lineHeight: 1.4 }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                    {item.link && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        Visit Live Project ↗
                      </div>
                    )}
                  </a>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                No portfolio project links attached yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
