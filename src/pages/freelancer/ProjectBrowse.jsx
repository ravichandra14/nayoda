import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  MapPin, 
  IndianRupee, 
  Star, 
  FileText, 
  Clock, 
  Bookmark, 
  X, 
  ArrowUpDown, 
  Briefcase, 
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import './FreelancerPages.css';

export function ProjectBrowse() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'recommended', 'saved'
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPaymentType, setSelectedPaymentType] = useState('All'); // 'All', 'Fixed Price', 'Hourly'
  const [selectedExperience, setSelectedExperience] = useState('All'); // 'All', 'Entry Level', 'Intermediate', 'Expert'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'budget_high', 'budget_low', 'proposals_most'
  
  const [savedIds, setSavedIds] = useState(() => JSON.parse(localStorage.getItem('saved_projects') || '[]'));
  const [projectsList, setProjectsList] = useState([]);
  const [proposalsList, setProposalsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await api.projects.list({ status: 'Open' });
        setProjectsList(data);
        const propsData = await api.proposals.list();
        setProposalsList(propsData);
      } catch (error) {
        console.error('Failed to load browse projects:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSaveProject = (id, e) => {
    e.stopPropagation();
    const updated = savedIds.includes(id) 
      ? savedIds.filter(x => x !== id) 
      : [...savedIds, id];
    setSavedIds(updated);
    localStorage.setItem('saved_projects', JSON.stringify(updated));
  };

  const resetFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setRemoteOnly(false);
    setSelectedCategory('All');
    setSelectedPaymentType('All');
    setSelectedExperience('All');
    setSortBy('newest');
    setActiveTab('all');
  };

  const isFilterActive = 
    searchQuery.trim() !== '' || 
    locationQuery.trim() !== '' || 
    remoteOnly || 
    selectedCategory !== 'All' || 
    selectedPaymentType !== 'All' || 
    selectedExperience !== 'All' ||
    activeTab !== 'all';

  // Numeric budget parser for sorting
  const parseBudget = (budgetStr) => {
    if (!budgetStr) return 0;
    const clean = budgetStr.replace(/[^0-9]/g, '');
    return parseInt(clean, 10) || 0;
  };

  // Filter Projects Logic
  let filteredProjects = projectsList.filter(project => {
    // Tab filtering
    if (activeTab === 'saved' && !savedIds.includes(project._id)) {
      return false;
    }
    if (activeTab === 'recommended') {
      const recTags = ['React', 'Node.js', 'Figma', 'UI/UX', 'Python', 'Mobile', 'AI'];
      const hasRecTag = project.tags && project.tags.some(t => recTags.some(rt => t.toLowerCase().includes(rt.toLowerCase())));
      if (!hasRecTag) return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = project.title?.toLowerCase().includes(q);
      const matchDesc = project.description?.toLowerCase().includes(q);
      const matchCategory = project.category?.toLowerCase().includes(q);
      const matchTags = project.tags && project.tags.some(t => t.toLowerCase().includes(q));
      const matchClient = project.clientName?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchCategory && !matchTags && !matchClient) {
        return false;
      }
    }

    // Location filter
    if (remoteOnly) {
      const loc = (project.location || '').toLowerCase();
      if (!loc.includes('remote')) return false;
    } else if (locationQuery.trim()) {
      const loc = (project.location || '').toLowerCase();
      if (!loc.includes(locationQuery.toLowerCase())) return false;
    }

    // Category filter
    if (selectedCategory !== 'All') {
      if ((project.category || 'Web Development').toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
    }

    // Payment Type filter
    if (selectedPaymentType !== 'All') {
      if ((project.paymentType || 'Fixed Price') !== selectedPaymentType) {
        return false;
      }
    }

    // Experience Level filter
    if (selectedExperience !== 'All') {
      if ((project.experience || 'Intermediate') !== selectedExperience) {
        return false;
      }
    }

    return true;
  });

  // Sort Projects Logic
  filteredProjects.sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
    }
    if (sortBy === 'budget_high') {
      return parseBudget(b.budget) - parseBudget(a.budget);
    }
    if (sortBy === 'budget_low') {
      return parseBudget(a.budget) - parseBudget(b.budget);
    }
    if (sortBy === 'proposals_most') {
      const countA = proposalsList.filter(p => p.projectId === a._id).length;
      const countB = proposalsList.filter(p => p.projectId === b._id).length;
      return countB - countA;
    }
    return 0;
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <div style={{ color: 'var(--color-primary)', fontWeight: 500 }}>Loading project listings...</div>
      </div>
    );
  }

  const categoriesList = [
    'All',
    'Web Development',
    'Design & Creative',
    'Mobile Apps',
    'AI & Machine Learning',
    'Writing & Translation',
    'Data & Analytics'
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">
            <Briefcase size={26} color="var(--color-primary)" />
            Find Projects
          </h1>
          <p className="page-subtitle">Discover active client listings, submit proposals, and land your next contract.</p>
        </div>
        {savedIds.length > 0 && (
          <Badge variant="primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <Bookmark size={14} style={{ marginRight: '0.35rem' }} />
            {savedIds.length} Saved Projects
          </Badge>
        )}
      </div>

      {/* Main Grid: Sidebar Filters + Projects Feed */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 280px) 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Filters Sidebar */}
        <Card style={{ padding: '1.5rem', position: 'sticky', top: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <SlidersHorizontal size={18} color="var(--color-primary)" />
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>Filter Jobs</h2>
            </div>
            {isFilterActive && (
              <button 
                onClick={resetFilters} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--color-primary)', 
                  fontSize: '0.8rem', 
                  fontWeight: 600, 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Category Filter */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  height: '38px',
                  padding: '0 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-base)',
                  color: 'var(--color-text-base)',
                  fontSize: '0.875rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Payment Type */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>Job Type</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                {['All', 'Fixed Price', 'Hourly'].map(type => (
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-text-base)' }}>
                    <input 
                      type="radio" 
                      name="paymentType" 
                      checked={selectedPaymentType === type} 
                      onChange={() => setSelectedPaymentType(type)}
                    />
                    {type === 'All' ? 'All Types' : type}
                  </label>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>Experience Level</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                {['All', 'Entry Level', 'Intermediate', 'Expert'].map(exp => (
                  <label key={exp} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-text-base)' }}>
                    <input 
                      type="radio" 
                      name="experience" 
                      checked={selectedExperience === exp} 
                      onChange={() => setSelectedExperience(exp)}
                    />
                    {exp === 'All' ? 'All Levels' : exp}
                  </label>
                ))}
              </div>
            </div>

            {/* Location & Remote */}
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>Location</label>
              <Input 
                placeholder="City or region..." 
                icon={<MapPin size={16} />} 
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                disabled={remoteOnly}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={remoteOnly} 
                  onChange={(e) => setRemoteOnly(e.target.checked)}
                />
                <span>Remote Only</span>
              </label>
            </div>
          </div>
        </Card>

        {/* Projects Feed Right Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Top Search & Filter Bar */}
          <Card style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: '260px' }}>
                <Input 
                  placeholder="Search projects by title, skill, or keyword..." 
                  icon={<Search size={18} />} 
                  fullWidth 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <ArrowUpDown size={16} style={{ color: 'var(--color-text-muted)' }} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    height: '38px',
                    padding: '0 1.75rem 0 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    outline: 'none',
                    backgroundColor: 'var(--color-bg-base)',
                    color: 'var(--color-text-base)',
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  <option value="newest">Newest First</option>
                  <option value="budget_high">Budget: High to Low</option>
                  <option value="budget_low">Budget: Low to High</option>
                  <option value="proposals_most">Most Proposals</option>
                </select>
              </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
              <button
                style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: activeTab === 'all' ? 'var(--color-primary)' : 'var(--color-bg-subtle)',
                  color: activeTab === 'all' ? 'white' : 'var(--color-text-base)',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  border: 'none', 
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onClick={() => setActiveTab('all')}
              >
                All Projects ({projectsList.length})
              </button>
              <button
                style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: activeTab === 'recommended' ? 'var(--color-primary)' : 'var(--color-bg-subtle)',
                  color: activeTab === 'recommended' ? 'white' : 'var(--color-text-base)',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.2s'
                }}
                onClick={() => setActiveTab('recommended')}
              >
                <Sparkles size={14} /> Recommended
              </button>
              <button
                style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: activeTab === 'saved' ? 'var(--color-primary)' : 'var(--color-bg-subtle)',
                  color: activeTab === 'saved' ? 'white' : 'var(--color-text-base)',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.2s'
                }}
                onClick={() => setActiveTab('saved')}
              >
                <Bookmark size={14} /> Saved ({savedIds.length})
              </button>
            </div>
          </Card>

          {/* Results Summary Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.25rem' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Showing <strong style={{ color: 'var(--color-text-base)' }}>{filteredProjects.length}</strong> open job listings
            </p>
            {isFilterActive && (
              <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                Filtered view
              </span>
            )}
          </div>

          {/* Projects List Feed */}
          {filteredProjects.length === 0 ? (
            <Card style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              <Briefcase size={48} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>No open projects match your criteria</h3>
              <p style={{ fontSize: '0.875rem', maxWidth: '400px', margin: '0 auto 1.5rem' }}>
                Try adjusting your search terms, changing location filters, or resetting filter options to see more jobs.
              </p>
              <Button variant="outline" size="sm" onClick={resetFilters} icon={<RotateCcw size={14} />}>
                Reset All Filters
              </Button>
            </Card>
          ) : (
            filteredProjects.map(project => {
              const isSaved = savedIds.includes(project._id);
              const proposalCount = proposalsList.filter(p => p.projectId === project._id).length;
              return (
                <Card 
                  key={project._id} 
                  className="gig-card" 
                  hoverable 
                  onClick={() => navigate(`/freelancer/browse/${project._id}`)}
                  style={{ cursor: 'pointer', padding: '1.5rem' }}
                >
                  <div className="gig-header">
                    <div>
                      <h3 className="gig-title" style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>
                        {project.title}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                        <span>Posted {new Date(project.createdAt || Date.now()).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Client: <strong style={{ color: 'var(--color-text-base)' }}>{project.clientName}</strong></span>
                        <span>•</span>
                        <Badge variant="subtle" style={{ fontSize: '0.75rem' }}>
                          {project.category || 'Web Development'}
                        </Badge>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div className="gig-budget" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {project.budget}
                      </div>
                      <Badge variant={project.paymentType === 'Hourly' ? 'info' : 'success'} style={{ marginTop: '0.35rem' }}>
                        {project.paymentType || 'Fixed Price'}
                      </Badge>
                    </div>
                  </div>

                  <p style={{ color: 'var(--color-text-base)', fontSize: '0.9rem', margin: '1rem 0', lineHeight: 1.6 }}>
                    {project.description.length > 240 ? `${project.description.substring(0, 240)}...` : project.description}
                  </p>

                  <div className="gig-meta" style={{ flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.85rem' }}>
                    <span className="meta-item">
                      <Clock size={15} /> {project.duration || project.deadline || 'Flexible'}
                    </span>
                    <span className="meta-item">
                      <MapPin size={15} /> {project.location || 'Remote'}
                    </span>
                    <span className="meta-item">
                      <Badge variant="warning" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem' }}>
                        {project.experience || 'Intermediate'}
                      </Badge>
                    </span>
                    <span className="meta-item">
                      <Star size={15} fill="#F59E0B" color="#F59E0B" /> {project.clientRating || '5.0'} Rating
                    </span>
                    <span className="meta-item">
                      <FileText size={15} /> {proposalCount} Proposals
                    </span>
                  </div>

                  {project.tags && project.tags.length > 0 && (
                    <div className="gig-tags" style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
                      {project.tags.map(tag => (
                        <span key={tag} className="gig-tag">{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="gig-footer">
                    <Button 
                      variant={isSaved ? "primary" : "ghost"} 
                      size="sm" 
                      onClick={(e) => handleSaveProject(project._id, e)}
                      icon={<Bookmark size={14} fill={isSaved ? "white" : "none"} />}
                    >
                      {isSaved ? "Saved" : "Save"}
                    </Button>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      <Button variant="primary" size="sm" icon={<ChevronRight size={14} />}>
                        Submit Bid
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
          {/* End of list */}
        </div>
      </div>
    </div>
  );
}
