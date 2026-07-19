import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Clock, CheckCircle, ChevronRight, MessageSquare, Search, Filter, ArrowUpDown } from 'lucide-react';
import { Card, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './SharedPages.css';

export function ProjectsList() {
  const location = useLocation();
  const isClient = location.pathname.startsWith('/client');
  const { currentUser } = useAuth();

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const currentUserId = currentUser?.id || currentUser?._id;
        const query = isClient ? { clientId: currentUserId } : { freelancerId: currentUserId };
        const data = await api.projects.list(query);
        setProjects(data);
      } catch (error) {
        console.error('Failed to load projects:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    if (currentUser) {
      loadProjects();
    }
  }, [currentUser, isClient]);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading projects...</div>;
  }

  // Parse numeric budget helper for sorting
  const parseBudget = (budgetStr) => {
    if (!budgetStr) return 0;
    const clean = budgetStr.replace(/[^0-9]/g, '');
    return parseInt(clean, 10) || 0;
  };

  // Filter & Sort Logic
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'All') {
      return matchesSearch;
    }
    return matchesSearch && p.status === statusFilter;
  });

  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortBy === 'Newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortBy === 'Oldest') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    if (sortBy === 'BudgetDesc') {
      return parseBudget(b.budget) - parseBudget(a.budget);
    }
    return 0;
  });

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">My Projects Directory</h1>
          <p className="page-subtitle">Track, filter, and manage all contract engagements.</p>
        </div>
        {isClient && (
          <Link to="/client/post-project">
            <Button variant="primary">Post a New Project</Button>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card style={{ marginBottom: '2rem' }}>
        <CardContent style={{ padding: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              type="text"
              placeholder="Search projects by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                height: '38px',
                padding: '0.5rem 1rem 0.5rem 2.5rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                outline: 'none',
                backgroundColor: 'var(--color-bg-base)',
                color: 'var(--color-text-base)',
                fontSize: '0.875rem'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} style={{ color: 'var(--color-text-muted)' }} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  height: '38px',
                  padding: '0 2rem 0 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  outline: 'none',
                  backgroundColor: 'var(--color-bg-base)',
                  color: 'var(--color-text-base)',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="All">All Statuses</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Needs Action">Needs Action</option>
                <option value="Under Dispute">Under Dispute</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowUpDown size={16} style={{ color: 'var(--color-text-muted)' }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  height: '38px',
                  padding: '0 2rem 0 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  outline: 'none',
                  backgroundColor: 'var(--color-bg-base)',
                  color: 'var(--color-text-base)',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="Newest">Newest First</option>
                <option value="Oldest">Oldest First</option>
                <option value="BudgetDesc">Budget: High to Low</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {sortedProjects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <Briefcase size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No projects found</h3>
            <p>No projects match your search filters or status selection.</p>
          </div>
        ) : (
          sortedProjects.map(project => {
            const isCompleted = project.status?.toLowerCase() === 'completed';
            const detailPath = isCompleted ? `./${project._id}/completed` : `./${project._id}`;
            return (
            <Card key={project._id}>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem 0' }}>
                      <Link to={detailPath} style={{ color: 'var(--color-text-base)', textDecoration: 'none' }}>
                        {project.title}
                      </Link>
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <span style={{ fontWeight: 500 }}>{isClient ? 'Freelancer' : 'Client'}:</span> {isClient ? (project.freelancerName || 'Awaiting Hire') : project.clientName}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} /> Deadline: {project.deadline}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                        Budget: {project.budget}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Badge variant={project.statusColor || 'info'}>{project.status}</Badge>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ fontWeight: 600 }}>{project.progress}% Completed</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>Last updated: {project.lastUpdate}</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${project.progress}%`, height: '100%', backgroundColor: isCompleted ? 'var(--color-success)' : `var(--color-${project.statusColor || 'primary'})`, transition: 'width 1s ease-out' }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    Created: {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                  <Link to={detailPath}>
                    <Button variant={isCompleted ? 'outline' : 'outline'} size="sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderColor: isCompleted ? 'var(--color-success)' : undefined, color: isCompleted ? 'var(--color-success)' : undefined }}>
                      {isCompleted ? '✓ View Completed Details' : 'View Project Details'} <ChevronRight size={16} />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
