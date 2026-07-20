import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, MapPin, CheckCircle, ArrowRight, UserCheck, Briefcase, IndianRupee, Sparkles, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import './ClientPages.css';

const CATEGORIES = [
  'All Categories',
  'Web & Fullstack Development',
  'UI/UX & Product Design',
  'Mobile App Development',
  'AI & Machine Learning',
  'DevOps & Cloud',
  'Content & Copywriting'
];

export function FreelancerSearch() {
  const [freelancers, setFreelancers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [minRating, setMinRating] = useState('0');
  const [rateRange, setRateRange] = useState('all');
  const [availability, setAvailability] = useState('all');

  const loadFreelancers = async () => {
    setIsLoading(true);
    try {
      const data = await api.freelancers.list({
        search: searchQuery,
        category: selectedCategory,
        minRating: minRating
      });
      setFreelancers(data);
    } catch (error) {
      console.error('Failed to load freelancers:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFreelancers();
  }, [selectedCategory, minRating]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadFreelancers();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setMinRating('0');
    setRateRange('all');
    setAvailability('all');
    loadFreelancers();
  };

  // Secondary local filter (for hourly rate & availability)
  const filteredFreelancers = freelancers.filter(f => {
    // Hourly rate check if rate provided
    if (rateRange !== 'all' && f.hourlyRate) {
      const numericRate = parseInt(f.hourlyRate.replace(/[^0-9]/g, ''), 10) || 0;
      if (rateRange === 'under1000' && numericRate > 1000) return false;
      if (rateRange === '1000to2500' && (numericRate < 1000 || numericRate > 2500)) return false;
      if (rateRange === 'above2500' && numericRate < 2500) return false;
    }
    return true;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Top Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 2rem',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '650px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(99, 102, 241, 0.2)', color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
            <Sparkles size={16} /> AI-Powered Talent Discovery
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, margin: '0 0 0.75rem 0', fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>
            Search & Hire Top Verified Freelancers
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', margin: 0, lineHeight: 1.5 }}>
            Filter thousands of pre-vetted professionals by skill set, hourly rate, client ratings, and past performance.
          </p>
        </div>
      </div>

      {/* Main Search & Filter Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Filter Controls Panel */}
        <Card style={{ padding: '1.5rem', position: 'sticky', top: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <SlidersHorizontal size={18} color="var(--color-primary)" /> Filters
            </h3>
            <button 
              onClick={resetFilters} 
              style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <RefreshCw size={12} /> Reset
            </button>
          </div>

          {/* Category Filter */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Category & Role</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-base)',
                color: 'var(--color-text-base)',
                fontSize: '0.875rem'
              }}
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Minimum Rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-base)',
                color: 'var(--color-text-base)',
                fontSize: '0.875rem'
              }}
            >
              <option value="0">Any Rating</option>
              <option value="4.0">⭐ 4.0 & above</option>
              <option value="4.5">⭐ 4.5 & above</option>
              <option value="4.8">⭐ 4.8 & above</option>
            </select>
          </div>

          {/* Hourly Rate Filter */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Hourly Budget Rate</label>
            <select
              value={rateRange}
              onChange={(e) => setRateRange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-base)',
                color: 'var(--color-text-base)',
                fontSize: '0.875rem'
              }}
            >
              <option value="all">Any Rate</option>
              <option value="under1000">Under ₹1,000 / hr</option>
              <option value="1000to2500">₹1,000 - ₹2,500 / hr</option>
              <option value="above2500">₹2,500+ / hr</option>
            </select>
          </div>
        </Card>

        {/* Right Search Results Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Keyword Search Form */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, skill (e.g. React, Figma, Node.js), or title..."
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem 0.85rem 2.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-base)',
                  color: 'var(--color-text-base)',
                  fontSize: '0.95rem'
                }}
              />
            </div>
            <Button type="submit" variant="primary">Search Talent</Button>
          </form>

          {/* Results Summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Showing <strong>{filteredFreelancers.length}</strong> available freelancer{filteredFreelancers.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Freelancers List */}
          {isLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Searching talent database...</div>
          ) : filteredFreelancers.length === 0 ? (
            <Card style={{ padding: '3rem', textAlign: 'center' }}>
              <UserCheck size={48} style={{ margin: '0 auto 1rem', color: 'var(--color-text-muted)', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>No Freelancers Found</h3>
              <p style={{ color: 'var(--color-text-muted)', margin: '0 0 1.5rem 0' }}>Try broadening your search keywords or clearing filter criteria.</p>
              <Button variant="outline" size="sm" onClick={resetFilters}>Reset All Filters</Button>
            </Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {filteredFreelancers.map((f) => (
                <Card key={f._id} style={{ padding: '1.5rem', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    
                    {/* Left Profile Summary */}
                    <div style={{ display: 'flex', gap: '1.25rem' }}>
                      <img
                        src={f.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`}
                        alt={f.name}
                        style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{f.name}</h3>
                          <Badge variant="success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                            <CheckCircle size={12} /> Verified Pro
                          </Badge>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '0.35rem' }}>
                          {f.title || 'Senior Software Engineer'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#F59E0B', fontWeight: 600 }}>
                            <Star size={14} fill="#F59E0B" /> {f.rating ? f.rating.toFixed(1) : '5.0'} ({f.reviews?.length || 12} reviews)
                          </span>
                          <span>•</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <MapPin size={14} /> {f.location || 'Remote'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Rate & Actions */}
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
                      <div>
                        <div style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                          {f.hourlyRate ? (f.hourlyRate.includes('hr') ? f.hourlyRate : `${f.hourlyRate} / hr`) : '₹1,500 / hr'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600, marginTop: '0.15rem' }}>
                          {f.jobsCompleted ? `${f.jobsCompleted} Projects Completed` : '98% Job Success'}
                        </div>
                      </div>
                      <Link to={`/client/freelancer/${f._id}`}>
                        <Button variant="primary" size="sm" icon={<ArrowRight size={16} />}>View Profile</Button>
                      </Link>
                    </div>

                  </div>

                  {/* Bio snippet */}
                  {f.bio && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '1rem 0 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {f.bio}
                    </p>
                  )}

                  {/* Skills tags */}
                  {f.skills && f.skills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                      {f.skills.map((skill, idx) => (
                        <span key={idx} style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-bg-subtle)', color: 'var(--color-text-base)', border: '1px solid var(--color-border)', fontWeight: 500 }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
