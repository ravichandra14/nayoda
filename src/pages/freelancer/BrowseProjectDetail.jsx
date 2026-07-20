import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, MapPin, FileText, Star, ShieldCheck, IndianRupee, Upload, Send, Paperclip, ExternalLink } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './FreelancerPages.css';

export function BrowseProjectDetail() {
  const { currentUser } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [showProposalPanel, setShowProposalPanel] = useState(false);

  // Form states for proposal
  const [bidAmount, setBidAmount] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [duration, setDuration] = useState('1 month');
  const [coverLetter, setCoverLetter] = useState('');

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const data = await api.projects.get(id);
        setProject(data);
      } catch (error) {
        console.error('Failed to load project details:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadProject();
  }, [id]);

  const handleProposalSubmit = async () => {
    if (!bidAmount.trim() || !coverLetter.trim()) {
      alert('Please fill out the Bid Amount and Cover Letter.');
      return;
    }

    try {
      const proposal = {
        projectId: project._id,
        bidAmount: `₹${bidAmount.replace(/[^0-9,.]/g, '')}`,
        estimatedTime: duration,
        coverLetter: coverLetter,
        negotiable: negotiable
      };

      await api.proposals.submit(proposal);
      alert('Proposal Submitted Successfully!');
      setShowProposalPanel(false);
      navigate('/freelancer/proposals');
    } catch (error) {
      alert(`Failed to submit proposal: ${error.message}`);
    }
  };

  const getFileUrl = (file) => {
    if (!file) return '#';
    let str = typeof file === 'string' ? file : (file.url || file.path || file.filename || '');
    if (!str) return '#';
    
    // Strip any fl_attachment flag so browsers preview files inline instead of downloading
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

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading project details...</div>;
  }

  if (!project) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Project Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>The requested project listing could not be found or has been deleted.</p>
        <Link to="/freelancer/browse"><Button variant="primary">Back to Search</Button></Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '2rem', height: '100%', position: 'relative' }}>
      {/* Main Content */}
      <div style={{ flex: 1, paddingBottom: '2rem' }}>
        <Link to="/freelancer/browse" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem', textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Back to Search
        </Link>

        <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{project.title}</h1>

        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Budget</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{project.budget}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Job Type</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{project.type}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Experience Level</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{project.experience}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Duration</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{project.duration}</div>
          </div>
        </div>

        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Job Description</h2>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'var(--color-text-base)' }}>
            {project.description}
          </div>
        </div>

        {project.files && project.files.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Project Attachments</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {project.files.map((file, idx) => (
                <a 
                  key={idx} 
                  href={getFileUrl(file)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--color-bg-subtle)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', width: 'fit-content', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}
                >
                  <Paperclip size={16} />
                  <span style={{ fontSize: '0.875rem' }}>{formatFileName(file)}</span>
                  <ExternalLink size={14} />
                </a>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Required Skills</h2>
          <div className="gig-tags">
            {project.tags.map(tag => (
              <span key={tag} className="gig-tag">{tag}</span>
            ))}
          </div>
        </div>

        {project.milestones && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Proposed Milestones</h2>
            <Card>
              {project.milestones.map((m, idx) => (
                <div key={idx} style={{ padding: '1rem', borderBottom: idx !== project.milestones.length - 1 ? '1px solid var(--color-border)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--color-bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 600 }}>{idx + 1}</div>
                    <span style={{ fontWeight: 500 }}>{m.title}</span>
                  </div>
                  <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{m.amount}</span>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>

      {/* Right Sidebar - Client Info & Actions */}
      <div style={{ width: '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Card>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Button variant="primary" fullWidth onClick={() => setShowProposalPanel(true)}>Submit Proposal</Button>
            <Button variant="outline" fullWidth icon={<Star size={16} />}>Save Job</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 style={{ fontSize: '1.125rem', margin: 0 }}>About the Client</h3>
          </CardHeader>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {project.client?.name || project.clientName} <ShieldCheck size={18} color="var(--color-success)" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontWeight: 500, color: 'var(--color-text-base)' }}>{project.client?.rating || project.clientRating}</span>
                <span>({project.client?.reviews || 0} reviews)</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
                <MapPin size={16} /> {project.client?.location || project.location || 'Remote'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
                <Clock size={16} /> Member since {project.client?.memberSince || new Date().getFullYear()}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
                <FileText size={16} /> {project.client?.jobsPosted || 0} jobs posted
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
                <IndianRupee size={16} /> {project.client?.totalSpent || '$0'} total spent
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Proposal Submission Panel (Centered Modal overlay) */}
      <div className={`proposal-panel ${showProposalPanel ? 'open' : ''}`} style={{
        position: 'fixed', top: '50%', left: '50%', width: '90%', maxWidth: '550px',
        backgroundColor: 'var(--color-bg-surface)', boxShadow: 'var(--shadow-xl)',
        borderRadius: 'var(--radius-lg)', zIndex: 100,
        transform: showProposalPanel ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
        opacity: showProposalPanel ? 1 : 0, pointerEvents: showProposalPanel ? 'auto' : 'none',
        transition: 'all 0.2s ease-in-out', display: 'flex', flexDirection: 'column',
        maxHeight: '90vh'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Submit Proposal</h2>
          <button onClick={() => setShowProposalPanel(false)} style={{ color: 'var(--color-text-muted)' }}>&times;</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Bid Amount</label>
            <Input
              type="number"
              placeholder="50.00"
              icon={<IndianRupee size={18} />}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>SkillSphere service fee is 10%</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => setNegotiable(e.target.checked)}
                /> Open to Negotiation
              </label>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Estimated Completion Time</label>
            <select
              className="input-field"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option>Less than 1 month</option>
              <option>1 to 3 months</option>
              <option>3 to 6 months</option>
              <option>More than 6 months</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Cover Letter</label>
            <textarea
              className="input-field"
              rows="8"
              placeholder="Why are you the best fit for this job?"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            ></textarea>
          </div>

          <div>
            <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Attachments</label>
            <div style={{
              border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)', padding: '2rem',
              textAlign: 'center', cursor: 'pointer', backgroundColor: 'var(--color-bg-subtle)'
            }}>
              <Upload size={24} style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem' }} />
              <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>Drag & drop files here</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Max size 25MB</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '1rem', justifyContent: 'flex-end', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}>
          <Button variant="ghost" onClick={() => setShowProposalPanel(false)}>Cancel</Button>
          <Button variant="primary" icon={<Send size={16} />} onClick={handleProposalSubmit}>Submit Proposal</Button>
        </div>
      </div>

      {/* Overlay for panel */}
      {showProposalPanel && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90, transition: 'opacity 0.2s ease-in-out' }} onClick={() => setShowProposalPanel(false)}></div>
      )}
    </div>
  );
}
