import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, IndianRupee, Star, FileText, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import './FreelancerPages.css';

export function ProjectBrowse() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState(() => JSON.parse(localStorage.getItem('saved_projects') || '[]'));
  const [projectsList, setProjectsList] = useState([]);
  const [proposalsList, setProposalsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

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

  const dbProjects = projectsList;

  let filteredProjects = dbProjects;
  if (activeTab === 'saved') {
    filteredProjects = dbProjects.filter(p => savedIds.includes(p._id));
  } else if (activeTab === 'recommended') {
    filteredProjects = dbProjects.filter(p => p.tags && p.tags.some(tag => ['React', 'Node.js', 'Figma', 'UI/UX'].includes(tag)));
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredProjects = filteredProjects.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
    );
  }

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading project listings...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 120px)' }}>
      {/* Filters Sidebar */}
      <div style={{ width: '280px', flexShrink: 0, overflowY: 'auto', paddingRight: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Filter size={20} />
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Filters</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>Location</h3>
            <Input placeholder="Enter city or area" icon={<MapPin size={16} />} />
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.875rem' }}>
              <input type="checkbox" defaultChecked /> Remote Only
            </label>
          </div>

          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>Job Type</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Hourly</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Fixed Price</label>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>Experience Level</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" /> Entry Level</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Intermediate</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Expert</label>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>Client Rating</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B' }}>
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginLeft: '0.25rem' }}>4.0 & up</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1 }}>
              <Input 
                placeholder="Search for projects by title, skill, or keyword..." 
                icon={<Search size={18} />} 
                fullWidth 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="primary">Search</Button>
          </div>

          <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--color-border)' }}>
            <button
              style={{ padding: '0.5rem 1rem', borderBottom: activeTab === 'all' ? '2px solid var(--color-primary)' : '2px solid transparent', fontWeight: activeTab === 'all' ? 600 : 400, color: activeTab === 'all' ? 'var(--color-primary)' : 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setActiveTab('all')}
            >
              All Projects
            </button>
            <button
              style={{ padding: '0.5rem 1rem', borderBottom: activeTab === 'recommended' ? '2px solid var(--color-primary)' : '2px solid transparent', fontWeight: activeTab === 'recommended' ? 600 : 400, color: activeTab === 'recommended' ? 'var(--color-primary)' : 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setActiveTab('recommended')}
            >
              Recommended
            </button>
            <button
              style={{ padding: '0.5rem 1rem', borderBottom: activeTab === 'saved' ? '2px solid var(--color-primary)' : '2px solid transparent', fontWeight: activeTab === 'saved' ? 600 : 400, color: activeTab === 'saved' ? 'var(--color-primary)' : 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setActiveTab('saved')}
            >
              Saved Projects
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingRight: '1rem' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Showing {filteredProjects.length} results</p>

          {filteredProjects.map(project => {
            const isSaved = savedIds.includes(project._id);
            const proposalCount = proposalsList.filter(p => p.projectId === project._id).length;
            return (
              <Card 
                key={project._id} 
                className="gig-card" 
                hoverable 
                onClick={() => navigate(`/freelancer/browse/${project._id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="gig-header">
                  <div>
                    <h3 className="gig-title" style={{ fontSize: '1.25rem' }}>{project.title}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      Posted {new Date(project.createdAt || Date.now()).toLocaleDateString()} by <span style={{ fontWeight: 500, color: 'var(--color-text-base)' }}>{project.clientName}</span>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="gig-budget" style={{ fontSize: '1.25rem' }}>{project.budget}</div>
                    <Badge variant={project.paymentType === 'Hourly' ? 'info' : 'success'} style={{ marginTop: '0.5rem' }}>
                      {project.paymentType}
                    </Badge>
                  </div>
                </div>

                <p style={{ color: 'var(--color-text-base)', fontSize: '0.875rem', margin: '1rem 0', lineHeight: 1.6 }}>
                  {project.description.substring(0, 220)}{project.description.length > 220 ? '...' : ''}
                </p>

                <div className="gig-meta" style={{ flexWrap: 'wrap' }}>
                  <span className="meta-item"><Clock size={16} /> {project.duration || 'Flexible'}</span>
                  <span className="meta-item"><MapPin size={16} /> {project.location}</span>
                  <span className="meta-item"><Star size={16} fill="#F59E0B" color="#F59E0B" /> {project.clientRating || '5.0'} Rating</span>
                  <span className="meta-item"><FileText size={16} /> {proposalCount} Proposals</span>
                </div>

                {project.tags && (
                  <div className="gig-tags">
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
                  >
                    {isSaved ? "Saved" : "Save Project"}
                  </Button>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <Button variant="outline" size="sm">View Details</Button>
                    <Button variant="primary" size="sm">Submit Bid</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
