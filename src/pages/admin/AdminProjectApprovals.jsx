import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Briefcase, FileText, Paperclip, ExternalLink, Filter, Search, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import '../shared/SharedPages.css';

export function AdminProjectApprovals() {
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'approved', 'rejected', 'all'
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await api.projects.list();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects for admin approval:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.admin.projects.approve(id);
      alert('Project approved successfully! It is now active and visible to freelancers.');
      loadProjects();
    } catch (error) {
      alert(`Approval failed: ${error.message}`);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this project listing?')) return;
    try {
      await api.admin.projects.reject(id);
      alert('Project listing rejected.');
      loadProjects();
    } catch (error) {
      alert(`Rejection failed: ${error.message}`);
    }
  };

  const getFileUrl = (file) => {
    if (!file) return '#';
    let str = typeof file === 'string' ? file : (file.url || file.path || file.filename || '');
    if (!str) return '#';
    
    str = str.replace('/upload/fl_attachment/', '/upload/');
    
    if (str.startsWith('http://') || str.startsWith('https://')) {
      return str;
    }

    if (str.includes('skillsphere_attachments/') || str.includes('cloudinary')) {
      const cleanId = str.replace(/^\/+/, '');
      const ext = str.split('.').pop().toLowerCase();
      const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
      const resourceType = isImage ? 'image' : 'raw';
      return `https://res.cloudinary.com/t6xrgf3f/${resourceType}/upload/${cleanId}`;
    }
    
    str = str.replace(/^\/?(uploads\/)?/, '');
    return `http://localhost:5000/uploads/${str}`;
  };

  const formatFileName = (file) => {
    if (!file) return 'Attachment';
    let str = typeof file === 'string' ? file : (file.name || file.url || file.filename || '');
    if (str.includes('/')) {
      str = str.split('/').pop().split('?')[0];
    }
    str = str.replace(/^\d+_[0-9a-zA-Z]+_?/, '').replace(/^\d+-/, '');
    return decodeURIComponent(str) || 'Attachment.pdf';
  };

  // Filter projects by tab and search
  const pendingCount = projects.filter(p => p.status === 'Pending Approval').length;
  const approvedCount = projects.filter(p => p.status === 'Open' || p.status === 'In Progress' || p.status === 'Completed').length;
  const rejectedCount = projects.filter(p => p.status === 'Rejected').length;

  const filteredProjects = projects.filter(p => {
    // Tab Filter
    if (activeTab === 'pending' && p.status !== 'Pending Approval') return false;
    if (activeTab === 'approved' && !(p.status === 'Open' || p.status === 'In Progress' || p.status === 'Completed')) return false;
    if (activeTab === 'rejected' && p.status !== 'Rejected') return false;

    // Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title && p.title.toLowerCase().includes(q);
      const matchClient = p.clientName && p.clientName.toLowerCase().includes(q);
      const matchCategory = p.category && p.category.toLowerCase().includes(q);
      return matchTitle || matchClient || matchCategory;
    }

    return true;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Project Approvals</h1>
          <p className="page-subtitle">Review, verify, and moderate client project listings before market publication.</p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: 'var(--color-bg-subtle)', padding: '0.35rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <button
            onClick={() => setActiveTab('pending')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'pending' ? 'var(--color-bg-base)' : 'transparent',
              color: activeTab === 'pending' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: activeTab === 'pending' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Pending Review
            {pendingCount > 0 && (
              <span style={{ padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-warning)', color: '#000', fontSize: '0.75rem', fontWeight: 700 }}>
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('approved')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'approved' ? 'var(--color-bg-base)' : 'transparent',
              color: activeTab === 'approved' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: activeTab === 'approved' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Approved ({approvedCount})
          </button>

          <button
            onClick={() => setActiveTab('rejected')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'rejected' ? 'var(--color-bg-base)' : 'transparent',
              color: activeTab === 'rejected' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: activeTab === 'rejected' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Rejected ({rejectedCount})
          </button>

          <button
            onClick={() => setActiveTab('all')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'all' ? 'var(--color-bg-base)' : 'transparent',
              color: activeTab === 'all' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: activeTab === 'all' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            All ({projects.length})
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Search projects or clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem 0.5rem 2.25rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-base)',
              color: 'var(--color-text-base)',
              fontSize: '0.875rem'
            }}
          />
        </div>
      </div>

      {/* Main Approvals List */}
      {isLoading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading projects...</div>
      ) : filteredProjects.length === 0 ? (
        <Card style={{ padding: '3.5rem', textAlign: 'center' }}>
          <CheckCircle size={48} style={{ margin: '0 auto 1rem', color: 'var(--color-success)', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>No Projects Found</h3>
          <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
            {activeTab === 'pending' ? 'All project submission requests have been reviewed and processed!' : 'No projects match your current tab or search criteria.'}
          </p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredProjects.map((project) => (
            <Card key={project._id} style={{ overflow: 'hidden' }}>
              <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', backgroundColor: 'var(--color-bg-subtle)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{project.title}</h3>
                    <Badge variant={project.status === 'Pending Approval' ? 'warning' : project.status === 'Rejected' ? 'danger' : 'success'}>
                      {project.status}
                    </Badge>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    <span>Client: <strong style={{ color: 'var(--color-text-base)' }}>{project.clientName}</strong></span>
                    <span>•</span>
                    <span>Category: <strong style={{ color: 'var(--color-text-base)' }}>{project.category}</strong></span>
                    <span>•</span>
                    <span>Budget: <strong style={{ color: 'var(--color-success)' }}>{project.budget}</strong></span>
                    <span>•</span>
                    <span>Type: <strong style={{ color: 'var(--color-text-base)' }}>{project.paymentType}</strong></span>
                  </div>
                </div>

                {project.status === 'Pending Approval' ? (
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Button 
                      variant="outline" 
                      onClick={() => handleReject(project._id)} 
                      style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                      icon={<XCircle size={16} />}
                    >
                      Reject
                    </Button>
                    <Button 
                      variant="primary" 
                      onClick={() => handleApprove(project._id)}
                      icon={<CheckCircle size={16} />}
                    >
                      Approve & Publish
                    </Button>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                    Status updated ({project.status})
                  </div>
                )}
              </div>

              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Job Description</h4>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap', color: 'var(--color-text-base)' }}>{project.description}</p>
                </div>

                {/* Attachments */}
                {project.files && project.files.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Project Attachments</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                      {project.files.map((file, idx) => (
                        <a 
                          key={idx} 
                          href={getFileUrl(file)} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--color-bg-base)', padding: '0.5rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 }}
                        >
                          <Paperclip size={14} />
                          <span>{formatFileName(file)}</span>
                          <ExternalLink size={12} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Milestones Breakdown */}
                {project.milestones && project.milestones.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Funding Scope & Milestones ({project.milestones.length})</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                      {project.milestones.map((m, idx) => (
                        <div key={idx} style={{ padding: '0.75rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg-base)' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{m.title}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            <span>Amount: <strong style={{ color: 'var(--color-success)' }}>{m.amount}</strong></span>
                            <Badge variant="warning">Escrow Locked</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
